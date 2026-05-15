from django.contrib import admin
from .models import Post, Comment

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "status", "created_at"]
    list_filter = ["status", "created_at", "tags"]
    search_fields = ["title", "content", "author__email"]
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ["status"]
    filter_horizontal = ["tags"]
    ordering = ["-created_at"]

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ["author", "post", "created_at"]
    search_fields = ["content", "author__email", "post__title"]
    ordering = ["created_at"]