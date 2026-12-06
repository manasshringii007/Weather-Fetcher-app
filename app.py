from flask import Flask, render_template, request, jsonify
import requests
import os

app = Flask(__name__)

# Add your OpenWeatherMap API key here
API_KEY = "04c63b044d695a915a2c23bf2bba8834"

CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather"
FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/weather")
def get_weather():
    city = request.args.get("city")

    if not city:
        return jsonify({"error": "Please enter a city name."}), 400

    try:
        # Send a request to get current weather
        response = requests.get(
            CURRENT_URL,
            params={
                "q": city,
                "appid": API_KEY,
                "units": "metric"
            },
            timeout=10
        )

        data = response.json()

        if response.status_code != 200:
            return jsonify({"error": "City not found. Please enter a valid city name."}), 404

        # Take only the information needed by our app
        weather_data = {
            "city": data["name"],
            "country": data["sys"]["country"],
            "temperature": data["main"]["temp"],
            "feels_like": data["main"]["feels_like"],
            "condition": data["weather"][0]["description"],
            "main_condition": data["weather"][0]["main"],
            "icon": data["weather"][0]["icon"],
            "humidity": data["main"]["humidity"],
            "wind_speed": data["wind"]["speed"]
        }

        return jsonify(weather_data)

    except requests.exceptions.RequestException:
        return jsonify({"error": "Internet or server problem. Please try again."}), 500
    except (KeyError, ValueError):
        return jsonify({"error": "Weather data could not be read."}), 500


@app.route("/forecast")
def get_forecast():
    city = request.args.get("city")

    if not city:
        return jsonify({"error": "Please enter a city name."}), 400

    try:
        response = requests.get(
            FORECAST_URL,
            params={
                "q": city,
                "appid": API_KEY,
                "units": "metric"
            },
            timeout=10
        )

        data = response.json()

        if response.status_code != 200:
            return jsonify({"error": "Forecast could not be found for this city."}), 404

        # The API gives weather every 3 hours.
        # We select one forecast near 12 noon for each day.
        daily_forecast = []
        used_dates = []

        for item in data["list"]:
            date = item["dt_txt"].split(" ")[0]
            time = item["dt_txt"].split(" ")[1]

            if date not in used_dates and "12:00:00" in time:
                daily_forecast.append({
                    "date": date,
                    "temperature": item["main"]["temp"],
                    "condition": item["weather"][0]["description"],
                    "icon": item["weather"][0]["icon"]
                })
                used_dates.append(date)

        return jsonify(daily_forecast)

    except requests.exceptions.RequestException:
        return jsonify({"error": "Internet or server problem. Please try again."}), 500
    except (KeyError, ValueError):
        return jsonify({"error": "Forecast data could not be read."}), 500


@app.route("/weather_by_location")
def weather_by_location():
    latitude = request.args.get("lat")
    longitude = request.args.get("lon")

    if not latitude or not longitude:
        return jsonify({"error": "Location was not provided."}), 400

    try:
        response = requests.get(
            CURRENT_URL,
            params={
                "lat": latitude,
                "lon": longitude,
                "appid": API_KEY,
                "units": "metric"
            },
            timeout=10
        )

        data = response.json()

        if response.status_code != 200:
            return jsonify({"error": "Could not get weather for your location."}), 404

        weather_data = {
            "city": data["name"],
            "country": data["sys"]["country"],
            "temperature": data["main"]["temp"],
            "feels_like": data["main"]["feels_like"],
            "condition": data["weather"][0]["description"],
            "main_condition": data["weather"][0]["main"],
            "icon": data["weather"][0]["icon"],
            "humidity": data["main"]["humidity"],
            "wind_speed": data["wind"]["speed"]
        }

        return jsonify(weather_data)

    except requests.exceptions.RequestException:
        return jsonify({"error": "Internet or server problem. Please try again."}), 500


if __name__ == "__main__":
    app.run(debug=True)