from django.shortcuts import render
from accounts.models import Profile


def play(request):
    # Pobieramy dane do leaderboardu i dajemy je do kontekstu, żeby można było wyświetlić aktualną pozycję gracza od razu 
    leaderboard = Profile.objects.select_related("user").order_by("-points", "user__username")

    my_rank = None
    my_points = None
    my_count = None

    if request.user.is_authenticated:
        my_profile = Profile.objects.filter(user=request.user).first()
        if my_profile:
            my_points = my_profile.points
            my_rank = Profile.objects.filter(points__gt=my_profile.points).count() + 1
            my_count = my_profile.play_count

    context = {
        "leaderboard": leaderboard[:100],
        "my_rank": my_rank,
        "my_points": my_points,
        "my_count": my_count,
    }

    return render(request, "pages/play.html", context)