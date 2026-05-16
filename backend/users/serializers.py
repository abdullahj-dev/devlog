from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from .models import Profile

User = get_user_model()

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["bio", "avatar"]
    
class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    class Meta:
        model = User
        fields = ["id", "name", "email", "created_at", "profile"]
        read_only_fields = ["id", "email", "created_at"]

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["name", "email", "password", "password2"]
    
    def validate(self, data):
        if data["password"] != data["password2"]:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return data
    
    def create(self, validated_data):
        validated_data.pop("password2")
        user = User.objects.create_user(**validated_data)
        return user
    
class UpdateProfileSerializer(serializers.ModelSerializer):
    bio = serializers.CharField(source="profile.bio", required=False)

    class Meta:
        model = User
        fields = ["name", "bio"]

    def update(self, instance, validated_data):
        profile_data = validated_data.pop("profile", {})
        instance.name = validated_data.get("name", instance.name)
        instance.save()

        profile = instance.profile
        profile.bio = profile_data.get("bio", profile.bio)
        profile.save()
        return instance