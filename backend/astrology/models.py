"""
Django models for the Astrology app.

This module defines the database models for storing user birth charts,
astrological calculations, and spiritual insights.
"""

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator
from decimal import Decimal


class User(AbstractUser):
    """Extended user model with spiritual and astrological preferences."""
    
    timezone = models.CharField(
        max_length=50, 
        default='UTC',
        help_text="User's timezone (e.g., 'America/New_York')"
    )
    
    language = models.CharField(
        max_length=10, 
        default='en',
        help_text="Preferred language code (e.g., 'en', 'es', 'hi')"
    )
    
    spiritual_interests = models.JSONField(
        default=list,
        blank=True,
        help_text="List of spiritual interests and practices"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        return self.username or self.email


class UserProfile(models.Model):
    """Extended user profile with onboarding and preference information."""
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )
    
    onboarding_complete = models.BooleanField(
        default=False,
        help_text="Whether user has completed onboarding process"
    )
    
    avatar = models.URLField(
        blank=True,
        help_text="User avatar/profile picture URL"
    )
    
    bio = models.TextField(
        blank=True,
        help_text="User biography or description"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "User Profile"
        verbose_name_plural = "User Profiles"

    def __str__(self):
        return f"{self.user.username}'s Profile"


class BirthData(models.Model):
    """Birth data information separate from calculated chart."""
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='birth_data'
    )
    
    # Birth details
    birth_date = models.DateField(
        help_text="Date of birth"
    )
    
    birth_time = models.TimeField(
        null=True, 
        blank=True,
        help_text="Time of birth (optional but recommended for accuracy)"
    )
    
    # Location details
    birth_place = models.CharField(
        max_length=200,
        help_text="Full birth place description"
    )
    
    city = models.CharField(
        max_length=100,
        help_text="City of birth"
    )
    
    country = models.CharField(
        max_length=100,
        help_text="Country of birth"
    )
    
    latitude = models.DecimalField(
        max_digits=10, 
        decimal_places=7,
        validators=[
            MinValueValidator(Decimal('-90.0')),
            MaxValueValidator(Decimal('90.0'))
        ],
        help_text="Latitude of birth location (-90 to 90)"
    )
    
    longitude = models.DecimalField(
        max_digits=10, 
        decimal_places=7,
        validators=[
            MinValueValidator(Decimal('-180.0')),
            MaxValueValidator(Decimal('180.0'))
        ],
        help_text="Longitude of birth location (-180 to 180)"
    )
    
    timezone = models.CharField(
        max_length=50,
        default='UTC',
        help_text="Timezone of birth location"
    )
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Birth Data"
        verbose_name_plural = "Birth Data"

    def __str__(self):
        return f"{self.user.username}'s Birth Data ({self.birth_date})"


class BirthChart(models.Model):
    """Birth chart information for astrological calculations."""
    
    user = models.OneToOneField(
        User, 
        on_delete=models.CASCADE,
        related_name='birth_chart'
    )
    
    birth_data = models.OneToOneField(
        BirthData,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        help_text="Associated birth data"
    )
    
    # Birth details (for backward compatibility)
    birth_date = models.DateField(
        null=True,
        blank=True,
        help_text="Date of birth"
    )
    
    birth_time = models.TimeField(
        null=True, 
        blank=True,
        help_text="Time of birth (optional but recommended for accuracy)"
    )
    
    # Location details (for backward compatibility)
    city = models.CharField(
        max_length=100,
        blank=True,
        help_text="City of birth"
    )
    
    country = models.CharField(
        max_length=100,
        blank=True,
        help_text="Country of birth"
    )
    
    latitude = models.DecimalField(
        max_digits=10, 
        decimal_places=6,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal('-90.0')),
            MaxValueValidator(Decimal('90.0'))
        ],
        help_text="Latitude of birth location (-90 to 90)"
    )
    
    longitude = models.DecimalField(
        max_digits=10, 
        decimal_places=6,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal('-180.0')),
            MaxValueValidator(Decimal('180.0'))
        ],
        help_text="Longitude of birth location (-180 to 180)"
    )
    
    # Astrological calculations
    sun_sign = models.CharField(
        max_length=20,
        blank=True,
        help_text="Sun sign (e.g., 'Aries', 'Taurus')"
    )
    
    moon_sign = models.CharField(
        max_length=20,
        blank=True,
        help_text="Moon sign (e.g., 'Cancer', 'Leo')"
    )
    
    ascendant = models.CharField(
        max_length=20,
        blank=True,
        help_text="Rising sign/Ascendant (e.g., 'Virgo', 'Libra')"
    )
    
    # Chart data
    chart_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Complete astrological chart data in JSON format"
    )
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Birth Chart"
        verbose_name_plural = "Birth Charts"

    def __str__(self):
        return f"{self.user.username}'s Birth Chart ({self.birth_date or 'Unknown Date'})"


class VimshottariDasha(models.Model):
    """Vimshottari Dasha periods for astrological timing."""
    
    DASHA_LEVELS = [
        ('mahadasha', 'Mahadasha'),
        ('antardasha', 'Antardasha'),
        ('pratyantardasha', 'Pratyantardasha'),
    ]
    
    PLANETS = [
        ('Sun', 'Sun'),
        ('Moon', 'Moon'),
        ('Mars', 'Mars'),
        ('Mercury', 'Mercury'),
        ('Jupiter', 'Jupiter'),
        ('Venus', 'Venus'),
        ('Saturn', 'Saturn'),
        ('Rahu', 'Rahu'),
        ('Ketu', 'Ketu'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='dasha_periods'
    )
    
    planet = models.CharField(
        max_length=20,
        choices=PLANETS,
        help_text="Planet governing this dasha period"
    )
    
    level = models.CharField(
        max_length=20,
        choices=DASHA_LEVELS,
        default='mahadasha',
        help_text="Level of dasha (Mahadasha, Antardasha, etc.)"
    )
    
    start_date = models.DateField(
        help_text="Start date of this dasha period"
    )
    
    end_date = models.DateField(
        help_text="End date of this dasha period"
    )
    
    # Additional details
    sub_planet = models.CharField(
        max_length=20,
        choices=PLANETS,
        blank=True,
        help_text="Sub-planet for antardasha/pratyantardasha"
    )
    
    duration_years = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Duration in years"
    )
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Vimshottari Dasha"
        verbose_name_plural = "Vimshottari Dashas"
        ordering = ['start_date']
        
        # Ensure no overlapping periods for the same user and level
        unique_together = ['user', 'planet', 'level', 'start_date']

    def __str__(self):
        sub_info = f" ({self.sub_planet})" if self.sub_planet else ""
        return f"{self.user.username} - {self.planet} {self.level}{sub_info} ({self.start_date} to {self.end_date})"
    
    @property
    def is_current(self):
        """Check if this dasha period is currently active."""
        from datetime import date
        today = date.today()
        return self.start_date <= today <= self.end_date


class DashaSystem(models.Model):
    """Dasha system configuration and calculations."""
    
    SYSTEM_TYPES = [
        ('vimshottari', 'Vimshottari Dasha'),
        ('ashtottari', 'Ashtottari Dasha'),
        ('kalachakra', 'Kalachakra Dasha'),
        ('chara', 'Chara Dasha'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='dasha_systems'
    )
    
    system_type = models.CharField(
        max_length=20,
        choices=SYSTEM_TYPES,
        default='vimshottari',
        help_text="Type of dasha system"
    )
    
    birth_chart = models.ForeignKey(
        'BirthChart',
        on_delete=models.CASCADE,
        related_name='dasha_systems',
        help_text="Associated birth chart"
    )
    
    # System configuration
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this dasha system is active for the user"
    )
    
    calculation_method = models.CharField(
        max_length=50,
        default='standard',
        help_text="Calculation method used for this system"
    )
    
    # System data
    system_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Complete dasha system calculations and periods"
    )
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Dasha System"
        verbose_name_plural = "Dasha Systems"
        unique_together = ['user', 'system_type', 'birth_chart']

    def __str__(self):
        return f"{self.user.username} - {self.get_system_type_display()}"


class SpiritualInsight(models.Model):
    """Spiritual insights and guidance generated for users."""
    
    INSIGHT_TYPES = [
        ('daily', 'Daily Guidance'),
        ('weekly', 'Weekly Reading'),
        ('monthly', 'Monthly Forecast'),
        ('transit', 'Transit Analysis'),
        ('dasha', 'Dasha Guidance'),
        ('question', 'Question Response'),
        ('meditation', 'Meditation Guidance'),
        ('ritual', 'Ritual Suggestion'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='spiritual_insights'
    )
    
    insight_type = models.CharField(
        max_length=20,
        choices=INSIGHT_TYPES,
        help_text="Type of spiritual insight"
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Title or subject of the insight"
    )
    
    content = models.TextField(
        help_text="Main content of the spiritual insight"
    )
    
    # Source information
    question = models.TextField(
        blank=True,
        help_text="Original question that prompted this insight"
    )
    
    sources = models.JSONField(
        default=list,
        blank=True,
        help_text="Knowledge sources used to generate this insight"
    )
    
    entities = models.JSONField(
        default=list,
        blank=True,
        help_text="Spiritual entities/concepts referenced"
    )
    
    # Metadata
    relevance_score = models.FloatField(
        default=0.0,
        help_text="Relevance score for this insight"
    )
    
    is_favorite = models.BooleanField(
        default=False,
        help_text="User marked this as favorite"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Spiritual Insight"
        verbose_name_plural = "Spiritual Insights"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.insight_type})"


class NewsletterSubscriber(models.Model):
    """Newsletter subscription model."""
    
    email = models.EmailField(
        unique=True,
        help_text="Subscriber email address"
    )
    
    name = models.CharField(
        max_length=100,
        blank=True,
        help_text="Subscriber name (optional)"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Whether the subscription is active"
    )
    
    subscribed_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When the user subscribed"
    )
    
    unsubscribed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the user unsubscribed (if applicable)"
    )
    
    # Subscription preferences
    frequency = models.CharField(
        max_length=20,
        choices=[
            ('daily', 'Daily'),
            ('weekly', 'Weekly'),
            ('monthly', 'Monthly'),
        ],
        default='weekly',
        help_text="Email frequency preference"
    )
    
    interests = models.JSONField(
        default=list,
        blank=True,
        help_text="Subscriber's interests and topics"
    )
    
    # Metadata
    source = models.CharField(
        max_length=50,
        default='website',
        help_text="Source of subscription (website, app, etc.)"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Newsletter Subscriber"
        verbose_name_plural = "Newsletter Subscribers"
        ordering = ['-subscribed_at']

    def __str__(self):
        return f"{self.email} ({'Active' if self.is_active else 'Inactive'})"


class MessageToUniverse(models.Model):
    """Messages that users send to the universe."""
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='messages_to_universe'
    )
    
    message = models.TextField(
        help_text="The user's message to the universe"
    )
    
    category = models.CharField(
        max_length=50,
        choices=[
            ('gratitude', 'Gratitude'),
            ('intention', 'Intention Setting'),
            ('prayer', 'Prayer'),
            ('manifestation', 'Manifestation'),
            ('healing', 'Healing Request'),
            ('guidance', 'Seeking Guidance'),
            ('general', 'General Message'),
        ],
        default='general',
        help_text="Category of the message"
    )
    
    is_private = models.BooleanField(
        default=True,
        help_text="Whether the message is private to the user"
    )
    
    blessing_count = models.IntegerField(
        default=0,
        help_text="Number of blessings this message has received"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Message to Universe"
        verbose_name_plural = "Messages to Universe"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.message[:50]}... ({self.category})"


class UniverseMessage(models.Model):
    """Messages or guidance from the universe to users."""
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='universe_messages'
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Title or subject of the universe message"
    )
    
    message = models.TextField(
        help_text="The message content from the universe"
    )
    
    message_type = models.CharField(
        max_length=50,
        choices=[
            ('daily_guidance', 'Daily Guidance'),
            ('response', 'Response to User Message'),
            ('insight', 'Spiritual Insight'),
            ('warning', 'Gentle Warning'),
            ('encouragement', 'Encouragement'),
            ('synchronicity', 'Synchronicity Message'),
        ],
        default='daily_guidance',
        help_text="Type of universe message"
    )
    
    is_read = models.BooleanField(
        default=False,
        help_text="Whether the user has read this message"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the message was read"
    )
    
    class Meta:
        verbose_name = "Universe Message"
        verbose_name_plural = "Universe Messages"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.message_type})"


class MoodEntry(models.Model):
    """Daily mood and emotional state tracking."""
    
    MOOD_CHOICES = [
        (1, 'Very Low'),
        (2, 'Low'),
        (3, 'Neutral'),
        (4, 'Good'),
        (5, 'Very Good'),
        (6, 'Excellent'),
        (7, 'Blissful'),
    ]
    
    ENERGY_CHOICES = [
        (1, 'Exhausted'),
        (2, 'Low Energy'),
        (3, 'Moderate'),
        (4, 'Energetic'),
        (5, 'Very Energetic'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='mood_entries'
    )
    
    date = models.DateField(
        help_text="Date of the mood entry"
    )
    
    mood_level = models.IntegerField(
        choices=MOOD_CHOICES,
        help_text="Overall mood level (1-7 scale)"
    )
    
    energy_level = models.IntegerField(
        choices=ENERGY_CHOICES,
        help_text="Energy level (1-5 scale)"
    )
    
    emotions = models.JSONField(
        default=list,
        blank=True,
        help_text="List of specific emotions experienced"
    )
    
    notes = models.TextField(
        blank=True,
        help_text="Additional notes about the day"
    )
    
    activities = models.JSONField(
        default=list,
        blank=True,
        help_text="Activities or practices done that day"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Mood Entry"
        verbose_name_plural = "Mood Entries"
        unique_together = ['user', 'date']
        ordering = ['-date']

    def __str__(self):
        mood_text = dict(self.MOOD_CHOICES).get(self.mood_level, 'Unknown')
        return f"{self.user.username} - {self.date} ({mood_text})"


class SpiritualJournal(models.Model):
    """Spiritual journal entries for personal reflection."""
    
    ENTRY_TYPES = [
        ('reflection', 'Personal Reflection'),
        ('gratitude', 'Gratitude Entry'),
        ('meditation', 'Meditation Notes'),
        ('dream', 'Dream Journal'),
        ('synchronicity', 'Synchronicity Record'),
        ('insight', 'Spiritual Insight'),
        ('prayer', 'Prayer/Intention'),
        ('general', 'General Entry'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='spiritual_journal_entries'
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Title of the journal entry"
    )
    
    content = models.TextField(
        help_text="Main content of the journal entry"
    )
    
    entry_type = models.CharField(
        max_length=50,
        choices=ENTRY_TYPES,
        default='general',
        help_text="Type of journal entry"
    )
    
    tags = models.JSONField(
        default=list,
        blank=True,
        help_text="Tags for categorizing the entry"
    )
    
    is_private = models.BooleanField(
        default=True,
        help_text="Whether the entry is private"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Spiritual Journal Entry"
        verbose_name_plural = "Spiritual Journal Entries"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.entry_type})"


class AIRitual(models.Model):
    """AI-generated personalized rituals and practices."""
    
    RITUAL_TYPES = [
        ('morning', 'Morning Ritual'),
        ('evening', 'Evening Ritual'),
        ('meditation', 'Meditation Practice'),
        ('manifestation', 'Manifestation Ritual'),
        ('cleansing', 'Energy Cleansing'),
        ('protection', 'Protection Ritual'),
        ('healing', 'Healing Practice'),
        ('celebration', 'Celebration Ritual'),
        ('seasonal', 'Seasonal Practice'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='ai_rituals'
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Title of the ritual"
    )
    
    description = models.TextField(
        help_text="Detailed description of the ritual"
    )
    
    ritual_type = models.CharField(
        max_length=50,
        choices=RITUAL_TYPES,
        help_text="Type of ritual"
    )
    
    steps = models.JSONField(
        default=list,
        help_text="Step-by-step instructions for the ritual"
    )
    
    duration_minutes = models.IntegerField(
        null=True,
        blank=True,
        help_text="Estimated duration in minutes"
    )
    
    materials_needed = models.JSONField(
        default=list,
        blank=True,
        help_text="List of materials or items needed"
    )
    
    astrological_timing = models.JSONField(
        default=dict,
        blank=True,
        help_text="Optimal astrological timing information"
    )
    
    is_favorite = models.BooleanField(
        default=False,
        help_text="Whether user marked this as favorite"
    )
    
    usage_count = models.IntegerField(
        default=0,
        help_text="Number of times user has performed this ritual"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "AI Ritual"
        verbose_name_plural = "AI Rituals"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.ritual_type})"


class WellnessTip(models.Model):
    """Personalized wellness tips and suggestions."""
    
    TIP_CATEGORIES = [
        ('physical', 'Physical Wellness'),
        ('mental', 'Mental Health'),
        ('emotional', 'Emotional Balance'),
        ('spiritual', 'Spiritual Growth'),
        ('relationships', 'Relationships'),
        ('career', 'Career & Purpose'),
        ('lifestyle', 'Lifestyle'),
        ('nutrition', 'Nutrition'),
        ('exercise', 'Exercise & Movement'),
        ('sleep', 'Sleep & Rest'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='wellness_tips'
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Title of the wellness tip"
    )
    
    content = models.TextField(
        help_text="Content of the wellness tip"
    )
    
    category = models.CharField(
        max_length=50,
        choices=TIP_CATEGORIES,
        help_text="Category of wellness tip"
    )
    
    difficulty_level = models.CharField(
        max_length=20,
        choices=[
            ('easy', 'Easy'),
            ('moderate', 'Moderate'),
            ('challenging', 'Challenging'),
        ],
        default='easy',
        help_text="Difficulty level to implement"
    )
    
    estimated_time = models.CharField(
        max_length=50,
        blank=True,
        help_text="Estimated time to complete (e.g., '5 minutes', '1 week')"
    )
    
    is_completed = models.BooleanField(
        default=False,
        help_text="Whether user has completed this tip"
    )
    
    is_favorite = models.BooleanField(
        default=False,
        help_text="Whether user marked this as favorite"
    )
    
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When the tip was completed"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Wellness Tip"
        verbose_name_plural = "Wellness Tips"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.category})"
