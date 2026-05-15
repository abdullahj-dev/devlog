from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PostViewSet, CommentViewSet

router = DefaultRouter()
router.register("", PostViewSet, basename="posts")

urlpatterns = [
    path("", include(router.urls)),
    path("<slug:post_slug>/comments/", CommentViewSet.as_view({"get": "list", "post": "create"}), name="post-comments"),
    path("<slug:post_slug>/comments/<int:pk>/", CommentViewSet.as_view({"delete": "destroy"}), name="post-comment-detail"),
]
