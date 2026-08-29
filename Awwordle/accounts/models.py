from django.conf import settings
from django.db import models

# custom profil gracza 
class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    play_count = models.PositiveIntegerField(default=0)
    wins = models.PositiveIntegerField(default=0)
    points = models.PositiveIntegerField(default=0)
    best_score = models.PositiveIntegerField(default=0)

    @property
    def winrate(self):
        if self.play_count > 0:
            return round((self.wins / self.play_count) * 100, 1)
        return 0

    def __str__(self):
        return self.user.username