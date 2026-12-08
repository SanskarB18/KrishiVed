from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "KRISHIVED — AI for Sustainable Agriculture"
    openweather_api_key: str = ""
    agmarknet_api_key: str = ""
    weather_provider: str = "open-meteo"  # "open-meteo" (keyless) or "openweather"
    weather_timeout_seconds: float = 6.0
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "*"]

    model_config = {"env_prefix": "KRISHIVED_", "env_file": ".env", "extra": "ignore"}


settings = Settings()
