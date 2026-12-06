// This function searches for weather using the city name
function searchWeather() {
    var city = document.getElementById("cityInput").value;

    if (city == "") {
        showMessage("Please enter a city name.");
        return;
    }

    fetchWeather("/weather?city=" + encodeURIComponent(city));
}


// This function gets weather data from our Python program
function fetchWeather(url) {
    showMessage("");

    fetch(url)
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            if (data.error) {
                showMessage(data.error);
                document.getElementById("weatherBox").classList.add("hidden");
            } else {
                displayWeather(data);
                loadForecast(data.city);
            }
        })
        .catch(function() {
            showMessage("Something went wrong. Please try again.");
        });
}


// This function displays the weather information
function displayWeather(data) {
    document.getElementById("weatherBox").classList.remove("hidden");

    document.getElementById("cityName").innerText =
        data.city + ", " + data.country;

    document.getElementById("condition").innerText = data.condition;
    document.getElementById("temperature").innerText =
        data.temperature + " °C";

    document.getElementById("feelsLike").innerText =
        "Feels like: " + data.feels_like + " °C";

    document.getElementById("humidity").innerText =
        data.humidity + " %";

    document.getElementById("windSpeed").innerText =
        data.wind_speed + " m/s";

    document.getElementById("weatherIcon").src =
        "https://openweathermap.org/img/wn/" + data.icon + "@2x.png";

    // Simple weather message based on the condition
    var condition = data.main_condition.toLowerCase();
    var alertText = "Weather looks normal. Have a good day!";

    if (condition.includes("rain") || condition.includes("thunderstorm")) {
        alertText = "Weather message: It may rain. Carry an umbrella.";
    } else if (condition.includes("snow")) {
        alertText = "Weather message: Snow is expected. Be careful outside.";
    } else if (condition.includes("clear")) {
        alertText = "Weather message: Clear weather.";
    }

    document.getElementById("weatherAlert").innerText = alertText;
}


// This function displays an error or information message
function showMessage(message) {
    document.getElementById("message").innerText = message;
}


// This function loads the forecast for five days
function loadForecast(city) {
    fetch("/forecast?city=" + encodeURIComponent(city))
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            var forecastBox = document.getElementById("forecast");
            forecastBox.innerHTML = "";

            if (data.error) {
                forecastBox.innerText = data.error;
                return;
            }

            for (var i = 0; i < data.length; i++) {
                var card = document.createElement("div");
                card.className = "forecast-card";

                card.innerHTML =
                    "<b>" + data[i].date + "</b>" +
                    "<br><img src='https://openweathermap.org/img/wn/" +
                    data[i].icon + "@2x.png' alt='weather icon'>" +
                    "<p>" + data[i].temperature + " °C</p>" +
                    "<p>" + data[i].condition + "</p>";

                forecastBox.appendChild(card);
            }
        });
}


// This function asks the browser for the user's location
function getMyLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                var lat = position.coords.latitude;
                var lon = position.coords.longitude;

                fetchWeather(
                    "/weather_by_location?lat=" + lat + "&lon=" + lon
                );
            },
            function() {
                showMessage("Location permission was not given.");
            }
        );
    } else {
        showMessage("Location is not supported by this browser.");
    }
}


// This function saves the current city in the favourites list
function saveFavourite() {
    var city = document.getElementById("cityName").innerText;

    if (city == "") {
        return;
    }

    var favourites = JSON.parse(localStorage.getItem("favourites")) || [];

    if (!favourites.includes(city)) {
        favourites.push(city);
        localStorage.setItem("favourites", JSON.stringify(favourites));
    }

    displayFavourites();
}


// This function shows saved favourite cities
function displayFavourites() {
    var favourites = JSON.parse(localStorage.getItem("favourites")) || [];
    var box = document.getElementById("favourites");

    box.innerHTML = "";

    for (var i = 0; i < favourites.length; i++) {
        var button = document.createElement("button");
        button.className = "favourite-button";
        button.innerText = favourites[i];

        button.onclick = function() {
            var cityName = this.innerText.split(",")[0];
            document.getElementById("cityInput").value = cityName;
            searchWeather();
        };

        box.appendChild(button);
    }
}


// Show favourites when the page opens
displayFavourites();
