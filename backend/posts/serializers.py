from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Post, Comment
from tags.models import Tag
from tags.serializers import TagSerializer

User = get_user_model()


class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ["id", "name", "email"]


class CommentSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)

    class Meta:
        model            = Comment
        fields           = ["id", "author", "content", "created_at"]
        read_only_fields = ["id", "author", "created_at"]


class PostListSerializer(serializers.ModelSerializer):
    author        = AuthorSerializer(read_only=True)
    tags          = TagSerializer(many=True, read_only=True)
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model  = Post
        fields = [
            "id", "title", "slug", "excerpt",
            "author", "tags", "status",
            "created_at", "comment_count",
        ]
        read_only_fields = ["id", "slug", "created_at"]

    def get_comment_count(self, obj):
        return obj.comments.count()


class PostDetailSerializer(serializers.ModelSerializer):
    author   = AuthorSerializer(read_only=True)
    tags     = TagSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    tag_ids  = serializers.PrimaryKeyRelatedField(
        many=True,
        write_only=True,
        queryset=Tag.objects.all(),   # ← clean direct import
        source="tags",
        required=False,               # ← not required — post can have no tags
    )

    class Meta:
        model  = Post
        fields = [
            "id", "title", "slug", "content", "excerpt",
            "author", "tags", "tag_ids",
            "status", "created_at", "updated_at", "comments",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at", "author"]