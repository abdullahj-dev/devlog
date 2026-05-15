from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django.shortcuts import get_object_or_404
from .models import Post, Comment
from .serializers import PostListSerializer, PostDetailSerializer, CommentSerializer
from .permissions import IsOwnerOrReadOnly

class PostViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    lookup_field = "slug"

    def get_queryset(self):
        qs = Post.objects.select_related("author").prefetch_related("tags", "comments")

        if self.request.user.is_authenticated:
            from django.db.models import Q
            qs = qs.filter(
                Q(status=Post.status.PUBLISHED) | Q(author=self.request.user)
            )
        else:
            qs = qs.filter(status=Post.Status.PUBLISHED)
        
        tag = self.request.query_params.get("tag")
        if tag:
            qs = qs.filter(tags__slug=tag)
        return qs
    
    def get_serializer_class(self):
        if self.action == "list":
            return PostListSerializer
        return PostDetailSerializer
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["post"])
    def publish(self, request, slug=None):
        post = self.get_object()
        post.status = Post.Status.PUBLISHED
        post.save()
        return Response({"status": "published"})
    
    @action(detail=True, methods=["post"])
    def unpublish(self, request, slug=None):
        post = self.get_object()
        post.status = Post.Status.DRAFT
        post.save()
        return Response({"status": "draft"})
    
class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def get_queryset(self):
        post = get_object_or_404(Post, slug=self.kwargs["post_slug"])
        return Comment.objects.filter(post=post).select_related("author")
    
    def perform_create(self, serializer):
        post = get_object_or_404(Post, slug=self.kwargs["post_slug"])
        serializer.save(author=self.request.user, post=post)
