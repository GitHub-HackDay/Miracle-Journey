"""
Newsletter subscription (SendGrid / SMTP only, no Mailchimp)
"""
import os, json, re
from datetime import datetime
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.core.mail import EmailMultiAlternatives
from django.shortcuts import get_object_or_404
from .models import NewsletterSubscriber
import logging

logger = logging.getLogger(__name__)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
WELCOME_SUBJECT = "Welcome to Your Monthly Cosmic Journey"

WELCOME_HTML = """
<div style='font-family:Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0b0f17;color:#f5f7fa;'>
  <div style='text-align:center;padding:8px 0 24px;'>
    <h1 style='margin:0;font-size:28px;letter-spacing:1px;background:linear-gradient(90deg,#ffd26f,#f7971e);-webkit-background-clip:text;color:transparent;'>Welcome Star Traveler</h1>
    <p style='margin:8px 0 0;font-size:14px;color:#c3cad5;'>You are subscribed</p>
  </div>
  <div style='background:#141c2b;border:1px solid #1f2a3a;border-radius:12px;padding:20px;'>
    <h2 style='margin-top:0;font-size:20px;color:#ffe7a1;'>What to Expect</h2>
    <p style='line-height:1.55;font-size:15px;'>Monthly curated astrological digest + access to an AI guide constrained to verified monthly notes.</p>
    <ul style='padding-left:18px;margin:16px 0;font-size:14px;color:#d0d7e2;'>
      <li>Cosmic brief</li>
      <li>Context-bound AI Q&A</li>
      <li>Early feature polls</li>
    </ul>
    <div style='text-align:center;margin:28px 0;'>
      <a href='{CHAT_URL}' style='display:inline-block;padding:14px 26px;background:linear-gradient(90deg,#f7971e,#ffd26f);color:#111;font-weight:600;text-decoration:none;border-radius:40px;font-size:15px;'>Start Exploring</a>
    </div>
    <p style='font-size:12px;color:#98a6b9;'>You can unsubscribe anytime via the link below.</p>
  </div>
  <div style='text-align:center;font-size:11px;color:#627089;margin-top:24px;'>© {YEAR} Miracle Journey – Charting Inner Skies</div>
  <div style='text-align:center;margin-top:12px;font-size:12px;'>{UNSUBSCRIBE_LINK}</div>
</div>
"""

@csrf_exempt
@require_http_methods(["POST"])
def subscribe_to_newsletter(request):
    try:
        data = json.loads(request.body or b"{}")
        email = (data.get('email') or '').strip().lower()
        source = (data.get('source') or 'unknown')[:64]
        if not email:
            return JsonResponse({'error': 'Email address is required'}, status=400)
        if not EMAIL_REGEX.match(email):
            return JsonResponse({'error': 'Invalid email format'}, status=400)
        subscriber, created = NewsletterSubscriber.objects.get_or_create(email=email, defaults={'source': source})
        if not subscriber.is_active:
            subscriber.is_active = True
            subscriber.save(update_fields=['is_active'])
        if created and not subscriber.welcome_email_sent:
            _send_welcome(subscriber)
        return JsonResponse({'success': True, 'email': email, 'created': created, 'welcome_email_sent': subscriber.welcome_email_sent})
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        logger.exception("Subscription error")
        return JsonResponse({'error': 'Internal error'}, status=500)


def _send_welcome(subscriber: NewsletterSubscriber):
    try:
        base_url = os.getenv('PUBLIC_BASE_URL', 'https://example.com')
        chat_url = os.getenv('CHAT_PORTAL_URL', f"{base_url}/chat")
        unsub_url = f"{base_url}/api/newsletter/unsubscribe/{subscriber.unsubscribe_token}"
        html = WELCOME_HTML.replace('{YEAR}', str(datetime.utcnow().year)).replace('{CHAT_URL}', chat_url).replace('{UNSUBSCRIBE_LINK}', f"<a href='{unsub_url}' style='color:#f7971e'>Unsubscribe</a>")
        text = f"Welcome! Visit {chat_url}\nUnsubscribe: {unsub_url}"
        msg = EmailMultiAlternatives(WELCOME_SUBJECT, text, os.getenv('DEFAULT_FROM_EMAIL','no-reply@example.com'), [subscriber.email])
        msg.attach_alternative(html, 'text/html')
        msg.send(fail_silently=False)
        subscriber.welcome_email_sent = True
        subscriber.save(update_fields=['welcome_email_sent'])
    except Exception as e:
        logger.warning(f"Failed to send welcome email: {e}")

@csrf_exempt
@require_http_methods(["GET"])
def newsletter_health_check(request):
    return JsonResponse({'service': 'sendgrid-smtp', 'status': 'ready'})

@csrf_exempt
@require_http_methods(["GET"])
def unsubscribe(request, token):
    subscriber = get_object_or_404(NewsletterSubscriber, unsubscribe_token=token)
    if subscriber.is_active:
        subscriber.is_active = False
        subscriber.save(update_fields=['is_active'])
        return HttpResponse("You have been unsubscribed.")
    return HttpResponse("Already unsubscribed.")
