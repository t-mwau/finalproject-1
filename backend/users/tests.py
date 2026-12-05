from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()


class AuthenticationApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_registration_creates_student_profile_and_session(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "amani",
                "password": "MangoGarden!42",
                "password_confirm": "MangoGarden!42",
                "first_name": "Amani",
                "last_name": "Wanjiku",
                "email": "amani@example.test",
                "grade_level": 4,
                "school_name": "Sunrise Primary",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(username="amani")
        self.assertEqual(user.role, "student")
        self.assertEqual(user.learner_profile.grade_level, 4)
        self.assertEqual(user.learner_profile.school_name, "Sunrise Primary")
        self.assertTrue(response.wsgi_request.user.is_authenticated)
        current_user = self.client.get("/api/me/")
        self.assertTrue(current_user.data["authenticated"])
        self.assertEqual(current_user.data["user"]["learner"]["grade_level"], 4)

    def test_registration_rejects_mismatched_passwords(self):
        response = self.client.post(
            "/api/register/",
            {
                "username": "amani",
                "password": "MangoGarden!42",
                "password_confirm": "DifferentGarden!42",
                "first_name": "Amani",
                "grade_level": 4,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(username="amani").exists())

    def test_login_rejects_invalid_credentials(self):
        User.objects.create_user(username="amani", password="MangoGarden!42")

        response = self.client.post(
            "/api/login/",
            {"username": "amani", "password": "wrong-password"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_registration_requires_csrf_token(self):
        client = APIClient(enforce_csrf_checks=True)
        details = {
            "username": "amani",
            "password": "MangoGarden!42",
            "password_confirm": "MangoGarden!42",
            "first_name": "Amani",
            "grade_level": 4,
        }

        rejected = client.post("/api/register/", details, format="json")
        self.assertEqual(rejected.status_code, 403)

        client.get("/api/csrf/")
        token = client.cookies["csrftoken"].value
        accepted = client.post(
            "/api/register/",
            details,
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(accepted.status_code, 201)
