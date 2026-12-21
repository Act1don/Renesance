from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .helpers import PASSWORD, make_user


class AuthPagesTests(TestCase):
    def test_login_page_and_login_flow(self):
        make_user("fan")
        self.assertContains(self.client.get(reverse("login")), "Log in")
        response = self.client.post(reverse("login"), {"username": "fan", "password": PASSWORD})
        self.assertRedirects(response, reverse("music:home"))

    def test_logout_redirects_home(self):
        make_user("fan")
        self.client.login(username="fan", password=PASSWORD)
        self.assertRedirects(self.client.post(reverse("logout")), reverse("music:home"))

    def test_register_creates_account_and_signs_in(self):
        response = self.client.post(
            reverse("music:register"),
            {
                "username": "newbie",
                "email": "n@example.com",
                "password1": PASSWORD,
                "password2": PASSWORD,
            },
        )
        self.assertRedirects(response, reverse("music:home"))
        self.assertTrue(get_user_model().objects.filter(username="newbie").exists())
