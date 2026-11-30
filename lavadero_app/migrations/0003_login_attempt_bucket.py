from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('lavadero_app', '0002_service_catalog'),
    ]

    operations = [
        migrations.CreateModel(
            name='LoginAttemptBucket',
            fields=[
                ('key', models.CharField(max_length=64, primary_key=True, serialize=False, verbose_name='clave de límite')),
                ('failed_attempts', models.PositiveIntegerField(default=0, verbose_name='intentos fallidos')),
                ('window_started_at', models.DateTimeField(verbose_name='inicio de ventana')),
                ('locked_until', models.DateTimeField(blank=True, null=True, verbose_name='bloqueado hasta')),
                ('updated_at', models.DateTimeField(auto_now=True, db_index=True, verbose_name='última actividad')),
            ],
            options={
                'verbose_name': 'límite de inicio de sesión',
                'verbose_name_plural': 'límites de inicio de sesión',
            },
        ),
    ]
