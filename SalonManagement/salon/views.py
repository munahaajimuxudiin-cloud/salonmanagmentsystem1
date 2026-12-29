from django.shortcuts import render

from .demo_data import DEMO_DATA


def page(request, section):
    return render(
        request,
        f"{section}.html",
        {"section": section, "demo_data": DEMO_DATA},
    )
