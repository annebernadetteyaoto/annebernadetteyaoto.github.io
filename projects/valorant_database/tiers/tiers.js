
const tiersContainer = document.getElementById("tiersContainer");


// =========================
// DIVISION ORDER
// =========================

const divisionOrder = [
    "IRON",
    "BRONZE",
    "SILVER",
    "GOLD",
    "PLATINUM",
    "DIAMOND",
    "ASCENDANT",
    "IMMORTAL"
];


// =========================
// GET EPISODE NUMBER
// =========================

const getEpisodeNumber = (assetObjectName) => {

    const match = assetObjectName.match(
        /Episode(\d+)_CompetitiveTierDataTable/i
    );

    return match ? Number(match[1]) : null;

};


// =========================
// FIND LATEST EPISODE
// =========================

const getLatestEpisode = (episodes) => {

    const validEpisodes = episodes
        .map(episode => ({
            ...episode,
            episodeNumber: getEpisodeNumber(
                episode.assetObjectName || ""
            )
        }))
        .filter(episode => episode.episodeNumber !== null);

    if (validEpisodes.length === 0) {
        throw new Error("No valid competitive tier episodes found.");
    }

    return validEpisodes.reduce((latest, current) => {

        return current.episodeNumber > latest.episodeNumber
            ? current
            : latest;

    });

};


// =========================
// GET RANK ICON
// =========================

const getRankIcon = (tier) => {

    return tier.largeIcon || tier.smallIcon || "";

};


// =========================
// CREATE RANK CELL
// =========================

const createRankCell = (tier) => {

    const icon = getRankIcon(tier);

    return `
        <div class="rank-cell">

            ${icon ? `
                <img
                    src="${icon}"
                    alt="${tier.tierName}"
                    class="rank-icon"
                >
            ` : ""}

            <h3 class="rank-name">
                ${tier.tierName}
            </h3>

        </div>
    `;

};


// =========================
// CREATE STANDALONE RANK
// UNRANKED / RADIANT
// =========================

const createStandaloneRank = (tier) => {

    const icon = getRankIcon(tier);

    return `
        <div class="rank-row standalone-row">

            <div class="rank-cell">

                ${icon ? `
                    <img
                        src="${icon}"
                        alt="${tier.tierName}"
                        class="rank-icon"
                    >
                ` : ""}

                <h3 class="rank-name">
                    ${tier.tierName}
                </h3>

            </div>

        </div>
    `;

};


// =========================
// CREATE DIVISION ROW
// =========================

const createDivisionRow = (tiers) => {

    const sortedTiers = [...tiers].sort((a, b) =>
        a.tier - b.tier
    );

    return `
        <div class="rank-row">

            ${sortedTiers.map(createRankCell).join("")}

        </div>
    `;

};


// =========================
// DISPLAY ALL TIERS
// =========================

const displayTiers = (tierData) => {

    tiersContainer.innerHTML = "";


    // Remove invalid and unused entries
    const validTiers = tierData.filter(tier => {

        return (
            tier.division !== "ECompetitiveDivision::INVALID" &&
            !tier.tierName.startsWith("Unused")
        );

    });


    // Find Unranked and Radiant
    const unranked = validTiers.find(tier =>
        tier.divisionName === "UNRANKED"
    );

    const radiant = validTiers.find(tier =>
        tier.divisionName === "RADIANT"
    );


    // Group normal divisions
    const divisions = {};

    validTiers.forEach(tier => {

        const divisionName = tier.divisionName;

        if (
            divisionName === "UNRANKED" ||
            divisionName === "RADIANT"
        ) {
            return;
        }

        if (!divisions[divisionName]) {
            divisions[divisionName] = [];
        }

        divisions[divisionName].push(tier);

    });


    // Start rank board
    let boardHTML = `
        <div class="rank-board">
    `;


    // Unranked at the top
    if (unranked) {
        boardHTML += createStandaloneRank(unranked);
    }


    // Sort divisions
    const sortedDivisions = Object.entries(divisions)
        .sort(([divisionA], [divisionB]) => {

            const positionA = divisionOrder.indexOf(divisionA);
            const positionB = divisionOrder.indexOf(divisionB);

            const orderA = positionA === -1
                ? Number.MAX_SAFE_INTEGER
                : positionA;

            const orderB = positionB === -1
                ? Number.MAX_SAFE_INTEGER
                : positionB;

            return orderA - orderB;

        });


    // Display each division as one row
    sortedDivisions.forEach(([divisionName, tiers]) => {

        boardHTML += createDivisionRow(tiers);

    });


    // Radiant at the bottom
    if (radiant) {
        boardHTML += createStandaloneRank(radiant);
    }


    boardHTML += `
        </div>
    `;

    tiersContainer.innerHTML = boardHTML;

};


// =========================
// FETCH COMPETITIVE TIERS
// =========================

const fetchTiers = async () => {

    try {

        const response = await fetch(
            "https://valorant-api.com/v1/competitivetiers"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch competitive tiers.");
        }

        const data = await response.json();


        // Find the latest episode
        const latestEpisode = getLatestEpisode(data.data);


        // Update episode label


        // Display tiers
        displayTiers(latestEpisode.tiers);


    } catch (error) {

        console.error("Error fetching competitive tiers:", error);

        tiersContainer.innerHTML = `
            <div class="text-center my-5">

                <h4>Error loading competitive tiers.</h4>

                <p>Please try again later.</p>

            </div>
        `;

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

fetchTiers();
