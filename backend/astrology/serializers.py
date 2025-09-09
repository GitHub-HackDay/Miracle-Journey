from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()
from .models import BirthData, BirthChart, VimshottariDasha, DashaSystem, UserProfile

try:
    from allauth.socialaccount.models import SocialAccount
    HAS_ALLAUTH = True
except ImportError:
    HAS_ALLAUTH = False


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    social_accounts = serializers.SerializerMethodField()
    onboarding_complete = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'date_joined', 'social_accounts', 'onboarding_complete')
        read_only_fields = ('id', 'username', 'date_joined', 'social_accounts')
    
    def get_social_accounts(self, obj):
        """Get social accounts for the user"""
        if HAS_ALLAUTH:
            try:
                accounts = SocialAccount.objects.filter(user=obj)
                return [{'provider': account.provider, 'uid': account.uid} for account in accounts]
            except Exception:
                pass
        return []

    def get_onboarding_complete(self, obj):
        """Get onboarding complete status from user profile"""
        try:
            return obj.profile.onboarding_complete
        except UserProfile.DoesNotExist:
            return False


class BirthDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = BirthData
        fields = '__all__'
        read_only_fields = ('user', 'created_at', 'updated_at')


class BirthChartSerializer(serializers.ModelSerializer):
    birth_data = BirthDataSerializer(read_only=True)
    
    class Meta:
        model = BirthChart
        fields = '__all__'
        read_only_fields = ('created_at',)


class VimshottariDashaSerializer(serializers.ModelSerializer):
    class Meta:
        model = VimshottariDasha
        fields = '__all__'


class DashaSystemSerializer(serializers.ModelSerializer):
    class Meta:
        model = DashaSystem
        fields = '__all__'


class BirthChartCreateSerializer(serializers.Serializer):
    birth_date = serializers.DateField()
    birth_time = serializers.TimeField()
    birth_place = serializers.CharField(max_length=200)
    latitude = serializers.DecimalField(max_digits=10, decimal_places=7, required=False)
    longitude = serializers.DecimalField(max_digits=10, decimal_places=7, required=False)
    timezone = serializers.CharField(max_length=50, required=False)
