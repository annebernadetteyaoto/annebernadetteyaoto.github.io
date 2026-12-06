
const coreModesContainer = document.getElementById("coreModesContainer");
const limitedModesContainer = document.getElementById("limitedModesContainer");


// =========================
// LAST UPDATED
// =========================

// Update this date whenever you manually update game-mode availability.
const lastUpdated = "December 6, 2026";


// =========================
// API URL
// =========================

const API_URL = "https://valorant-api.com/v1/gamemodes";


// =========================
// NORMALIZE MODE NAMES
// =========================

const normalizeName = (name) => {
    return name.trim().toLowerCase();
};


// =========================
// ESCAPE HTML
// =========================

const escapeHTML = (value) => {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

};


// =========================
// CREATE QUEUE INFORMATION
// =========================

const createQueues = (queues) => {

    if (!queues || queues.length === 0) {
        return "";
    }

    return `
        <div class="gamemode-queues">

            <span class="detail-label">Queues</span>

            <div class="queue-list">

                ${queues.map(queue => `
                    <span class="queue-badge">
                        ${escapeHTML(queue.displayName)}
                    </span>
                `).join("")}

            </div>

        </div>
    `;

};


// =========================
// CREATE GAME MODE CARD
// =========================

const createGamemodeCard = (mode, apiMode) => {

    const icon = apiMode?.displayIcon;
    const duration = apiMode?.duration;
    const description = apiMode?.description;

    const playableStatus = mode.isPlayable
        ? "Currently Playable"
        : "Not Currently Playable";

    const statusClass = mode.isPlayable
        ? "playable"
        : "unavailable";


    return `
        <div class="col-12 col-md-6 col-lg-4">

            <div class="gamemode-card">

                <div class="gamemode-card-header">

                    ${icon ? `
                        <img
                            src="${escapeHTML(icon)}"
                            alt=""
                            class="gamemode-icon"
                            loading="lazy"
                        >
                    ` : `
                        <div class="gamemode-icon-placeholder">
                            ?
                        </div>
                    `}

                    <div class="gamemode-title">

                        <h3>
                            ${escapeHTML(mode.displayName)}
                        </h3>

                        <span class="gamemode-category">
                            ${mode.category === "core"
                                ? "CORE"
                                : "LIMITED-TIME"}
                        </span>

                    </div>

                </div>


                <div class="gamemode-card-body">

                    ${mode.category === "limited-time" ? `
                        <span class="availability-badge ${statusClass}">
                            ${playableStatus}
                        </span>
                    ` : ""}


                    ${description ? `
                        <div class="gamemode-description">
                            ${escapeHTML(description)}
                        </div>
                    ` : `
                        <div class="gamemode-description">
                            Description unavailable.
                        </div>
                    `}


                    ${duration ? `
                        <div class="gamemode-detail">

                            <span class="detail-label">
                                Duration
                            </span>

                            <span>
                                ${escapeHTML(duration)}
                            </span>

                        </div>
                    ` : ""}


                    ${createQueues(mode.queues)}

                </div>

            </div>

        </div>
    `;

};


// =========================
// DISPLAY GAME MODES
// =========================

const displayGamemodes = (gamemodes, apiModes) => {

    // Match API modes using their display names
    const apiModeMap = new Map(
        apiModes.map(mode => [
            normalizeName(mode.displayName),
            mode
        ])
    );


    // Separate categories
    const coreModes = gamemodes.filter(mode =>
        mode.category === "core"
    );

    const limitedModes = gamemodes
        .filter(mode => mode.category === "limited-time")
        .sort((a, b) => {

            // Currently playable modes come first
            if (a.isPlayable !== b.isPlayable) {
                return Number(b.isPlayable) - Number(a.isPlayable);
            }

            // Alphabetical order within each availability group
            return a.displayName.localeCompare(b.displayName);

        });


    // Display core modes in JSON order
    coreModesContainer.innerHTML = coreModes.length > 0
        ? coreModes.map(mode => {

            const apiMode = apiModeMap.get(
                normalizeName(mode.displayName)
            );

            return createGamemodeCard(mode, apiMode);

        }).join("")
        : `<p class="text-center">No core game modes found.</p>`;


    // Display limited-time modes
    limitedModesContainer.innerHTML = limitedModes.length > 0
        ? limitedModes.map(mode => {

            const apiMode = apiModeMap.get(
                normalizeName(mode.displayName)
            );

            return createGamemodeCard(mode, apiMode);

        }).join("")
        : `<p class="text-center">No limited-time game modes found.</p>`;

};


// =========================
// FETCH GAME MODES
// =========================

const fetchGamemodes = async () => {

    try {

        // Fetch JSON and API independently
        const [jsonResult, apiResult] = await Promise.allSettled([

            fetch("gamemodes.json").then(response => {

                if (!response.ok) {
                    throw new Error("Failed to load gamemodes.json");
                }

                return response.json();

            }),

            fetch(API_URL).then(response => {

                if (!response.ok) {
                    throw new Error("Failed to fetch game modes API");
                }

                return response.json();

            })

        ]);


        // JSON is required because it contains manual data
        if (jsonResult.status === "rejected") {
            throw jsonResult.reason;
        }

        const gamemodes = jsonResult.value.gamemodes;


        // API information is optional
        let apiModes = [];

        if (apiResult.status === "fulfilled") {

            apiModes = apiResult.value.data;

        } else {

            console.error(
                "Could not load API game-mode information:",
                apiResult.reason
            );

        }


        // Display modes
        displayGamemodes(gamemodes, apiModes);


        // Last updated date
        document.getElementById("lastUpdated").textContent =
            `Last updated: ${lastUpdated}`;


    } catch (error) {

        console.error("Error loading game modes:", error);

        coreModesContainer.innerHTML = `
            <div class="col-12 text-center">
                <p>Error loading game modes.</p>
            </div>
        `;

        limitedModesContainer.innerHTML = "";

        document.getElementById("lastUpdated").textContent =
            `Last updated: ${lastUpdated}`;

    }

};


// =========================
// CURRENT YEAR
// =========================

document.getElementById("currentYear").textContent =
    new Date().getFullYear();


// =========================
// INITIALIZE
// =========================

fetchGamemodes();
