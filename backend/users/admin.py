from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from users.models import User


@admin.register(User)
class SomaRiseUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("SomaRise", {"fields": ("role",)}),)
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("SomaRise", {"fields": ("role",)}),
    )
    list_display = (*UserAdmin.list_display, "role")
    list_filter = (*UserAdmin.list_filter, "role")
