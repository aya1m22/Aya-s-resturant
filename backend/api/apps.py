from django.apps import AppConfig


class ApiConfig(AppConfig):
    name = 'api'
    def ready(self):
        # Import signals to ensure handlers are connected
        try:
            import api.signals  # noqa
        except Exception:
            pass
