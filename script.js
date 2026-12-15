
const countryInput = document.getElementById("countryInput");
const searchBtn = document.getElementById("searchBtn");
const randomBtn = document.getElementById("randomBtn");
const message = document.getElementById("message");
const countryCard = document.getElementById("countryCard");
const emptyState = document.getElementById("emptyState");

// Search button
searchBtn.addEventListener("click", () => {
    searchCountry(countryInput.value);
});

// Enter key search
countryInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchCountry(countryInput.value);
    }
});

// Popular country buttons
document.querySelectorAll(".country-chip").forEach(button => {
    button.addEventListener("click", () => {
        countryInput.value = button.dataset.country;
        searchCountry(button.dataset.country);
    });
});

// Search country using REST Countries API
async function searchCountry(name) {

    const country = name.trim();

    if (!country) {
        message.textContent = "Please enter a country name!";
        return;
    }

    setLoading(true);
    message.textContent = "✦ Exploring the world...";

    countryCard.classList.add("hidden");

    try {
        const response = await fetch(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(country)}`
        );

        if (!response.ok) {
            throw new Error("Country not found");
        }

        const data = await response.json();

        const result = data.find(item =>
            item.name.common.toLowerCase() === country.toLowerCase()
        ) || data[0];

        displayCountry(result);

        message.textContent = "✦ Country information loaded successfully!";

    } catch (error) {
        message.textContent =
            "⚠ Country not found. Try another country name.";
        countryCard.classList.add("hidden");
        emptyState.classList.remove("hidden");

    } finally {
        setLoading(false);
    }
}

// Display country details
function displayCountry(country) {

    const getText = value => value || "Not available";

    // Country flag
    document.getElementById("flag").src =
        country.flags.png || country.flags.svg;

    document.getElementById("flag").alt =
        country.name.common + " flag";

    // Country name
    document.getElementById("countryName").textContent =
        country.name.common;

    document.getElementById("officialName").textContent =
        country.name.official;

    document.getElementById("countryCode").textContent =
        country.cca2 || "--";

    // Population
    const population = country.population || 0;

    document.getElementById("population").textContent =
        population.toLocaleString("en-IN");

    document.getElementById("populationShort").textContent =
        new Intl.NumberFormat("en", {
            notation: "compact",
            maximumFractionDigits: 2
        }).format(population);

    // Capital
    document.getElementById("capital").textContent =
        getText(country.capital?.join(", "));

    // Region and subregion
    document.getElementById("region").textContent =
        getText(country.region);

    document.getElementById("subregion").textContent =
        getText(country.subregion);

    // Currency
    const currencyData = country.currencies
        ? Object.entries(country.currencies).map(([code, item]) =>
            `${item.name} (${code})`
        ).join(", ")
        : "Not available";

    const currencySymbols = country.currencies
        ? Object.values(country.currencies)
            .map(item => item.symbol || "")
            .filter(Boolean).join(", ")
        : "";

    document.getElementById("currency").textContent =
        currencyData;

    document.getElementById("currencySymbol").textContent =
        currencySymbols || "Currency symbol unavailable";

    // Languages
    const languages = country.languages
        ? Object.values(country.languages).join(", ")
        : "Not available";

    document.getElementById("languages").textContent = languages;

    // Other information
    document.getElementById("continent").textContent =
        getText(country.continents?.join(", "));

    document.getElementById("area").textContent =
        country.area != null
            ? country.area.toLocaleString("en-IN") + " km²"
            : "Not available";

    document.getElementById("driving").textContent =
        getText(country.car?.side);

    document.getElementById("callingCode").textContent =
        country.idd?.root
            ? country.idd.root + (country.idd.suffixes?.[0] || "")
            : "Not available";

    // Population graphic
    const percentage = Math.min((population / 1500000000) * 100, 100);

    document.getElementById("populationBar").style.width =
        percentage + "%";

    // Show country information
    emptyState.classList.add("hidden");
    countryCard.classList.remove("hidden");
}

// Loading state
function setLoading(loading) {
    searchBtn.disabled = loading;
    randomBtn.disabled = loading;

    searchBtn.innerHTML = loading
        ? "Loading..."
        : 'Explore <span>→</span>';
}

// Random country feature
async function randomCountry() {

    setLoading(true);
    message.textContent = "✦ Finding a surprise destination...";

    try {
        const response = await fetch(
            "https://restcountries.com/v3.1/all?fields=name"
        );

        if (!response.ok) {
            throw new Error("Unable to load countries");
        }

        const countries = await response.json();

        const random = countries[
            Math.floor(Math.random() * countries.length)
        ];

        countryInput.value = random.name.common;

        await searchCountry(random.name.common);

    } catch (error) {
        message.textContent =
            "⚠ Unable to find a random country. Try again.";

    } finally {
        setLoading(false);
    }
}

randomBtn.addEventListener("click", randomCountry);

// Load India as the first example
searchCountry("India");
