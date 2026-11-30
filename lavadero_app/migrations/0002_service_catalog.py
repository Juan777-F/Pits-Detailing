from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import migrations, models


def create_initial_services(apps, schema_editor):
    Service = apps.get_model('lavadero_app', 'Service')
    services = (
        ('Lavado exterior', Decimal('25000')),
        ('Lavado general', Decimal('35000')),
        ('Lavado interior y exterior', Decimal('45000')),
        ('Lavado de motor', Decimal('30000')),
        ('Detailing básico', Decimal('80000')),
        ('Detailing premium', Decimal('150000')),
        ('Pulido', Decimal('120000')),
    )
    for name, price in services:
        Service.objects.get_or_create(name=name, defaults={'default_price': price})


def remove_initial_services(apps, schema_editor):
    Service = apps.get_model('lavadero_app', 'Service')
    names = (
        'Lavado exterior',
        'Lavado general',
        'Lavado interior y exterior',
        'Lavado de motor',
        'Detailing básico',
        'Detailing premium',
        'Pulido',
    )
    Service.objects.filter(name__in=names).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('lavadero_app', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Service',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=120, unique=True, verbose_name='nombre')),
                ('default_price', models.DecimalField(decimal_places=2, default=Decimal('0'), max_digits=12, validators=[MinValueValidator(Decimal('0'))], verbose_name='precio sugerido')),
                ('is_active', models.BooleanField(default=True, verbose_name='activo')),
            ],
            options={
                'verbose_name': 'servicio ofrecido',
                'verbose_name_plural': 'servicios ofrecidos',
                'ordering': ['name'],
            },
        ),
        migrations.RunPython(create_initial_services, remove_initial_services),
    ]
