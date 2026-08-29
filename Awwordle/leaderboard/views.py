from django.shortcuts import render
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_GET, require_POST
from accounts.models import Profile
import json


# Widok wyświetlający ranking graczy. Pokazuje top 100 i pozycję aktualnie zalogowanego gracza.
@require_GET
def leaderboard(request):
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
    return render(request, "pages/leaderboard.html", context)

# Widok do zapisywania wyniku gry. Oczekuje danych w formacie JSON z informacją o wygranej, liczbie prób, itp. Aktualizuje profil gracza i zwraca aktualne statystyki.
@login_required
@require_POST
def submit_result(request):
    data = json.loads(request.body)

    won = data.get("won", False)
    attempts_used = data.get("attempts_used", 0)
    max_attempts = data.get("max_attempts", 6)
    word_length = data.get("word_length", 5)

    profile, _ = Profile.objects.get_or_create(user=request.user)

    profile.play_count += 1

    score = 0
    if won:
        profile.wins += 1

        base_points = 100
        length_multipliers = {
            3: 0.8,
            4: 0.9,
            5: 1.0,
            6: 1.3,
            7: 1.8,
            8: 2.4,
            9: 2.9,
            10: 3.4,
        }
        length_multiplier = length_multipliers[word_length]
        chance_multiplier = 6 / max_attempts
        speed_multiplier = max_attempts / attempts_used

        score = round(base_points * length_multiplier * chance_multiplier * speed_multiplier)

        profile.points += score
        if score > profile.best_score:
            profile.best_score = score

    profile.save()

    return JsonResponse({
        "ok": True,
        "won": won,
        "score": score,
        "play_count": profile.play_count,
        "wins": profile.wins,
        "points": profile.points,
        "best_score": profile.best_score,
    })

# Dane potrzebne do wyświetlenia rankingu i aktualizacji
@require_GET
def leaderboard_data(request):
    profiles = Profile.objects.select_related("user").order_by("-points", "user__username")[:100]

    leaders = [
        {
            "username": profile.user.username,
            "points": profile.points,
            "is_current_user": request.user.is_authenticated and profile.user_id == request.user.id,
        }
        for profile in profiles
    ]

    return JsonResponse({
        "leaders": leaders,
    })