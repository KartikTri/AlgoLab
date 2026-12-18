// ============================================
// ALGOLAB — ARRAY SORTING VISUALISER
// Bubble Sort + Selection Sort
// ============================================


// 1. DOM ELEMENTS

const arrayForm = document.getElementById("arrayForm");
const arrayInput = document.getElementById("arrayInput");
const arraySize = document.getElementById("arraySize");
const arraySizeValue = document.getElementById("arraySizeValue");
const generateArrayButton = document.getElementById("generateArray");

const arrayStage = document.getElementById("arrayStage");
const arrayCount = document.getElementById("arrayCount");
const arrayMessage = document.getElementById("arrayMessage");

const algorithmSelect = document.getElementById("algorithmSelect");
const startSortButton = document.getElementById("startSort");
const pauseSortButton = document.getElementById("pauseSort");
const resetSortButton = document.getElementById("resetSort");
const sortSpeed = document.getElementById("sortSpeed");
const sortStatus = document.getElementById("sortStatus");

const stepCounter = document.getElementById("stepCounter");
const comparisonCounter = document.getElementById("comparisonCounter");
const swapCounter = document.getElementById("swapCounter");

const bestComplexity = document.getElementById("bestComplexity");
const averageComplexity = document.getElementById("averageComplexity");
const worstComplexity = document.getElementById("worstComplexity");
const spaceComplexity = document.getElementById("spaceComplexity");


// 2. STATE

let currentArray = [12, 8, 23, 4, 16, 11, 19, 7];
let originalArray = [...currentArray];

let sortingSteps = [];
let currentStep = 0;

let sortTimer = null;

let isSorting = false;
let isPaused = false;

let comparisonCount = 0;
let swapCount = 0;


// 3. HELPERS

function getAlgorithmName() {

    if (algorithmSelect.value === "selection") {
        return "Selection Sort";
    }

    if (algorithmSelect.value === "insertion") {
        return "Insertion Sort";
    }

    return "Bubble Sort";
}


function updateStartButtonLabel() {
    startSortButton.textContent = `Start ${getAlgorithmName()} →`;
}


function updateComplexity() {

    const algorithm = algorithmSelect.value;

    if (algorithm === "bubble") {

        bestComplexity.textContent = "O(n)";
        averageComplexity.textContent = "O(n²)";
        worstComplexity.textContent = "O(n²)";

    } else if (algorithm === "selection") {

        bestComplexity.textContent = "O(n²)";
        averageComplexity.textContent = "O(n²)";
        worstComplexity.textContent = "O(n²)";

    } else {

        bestComplexity.textContent = "O(n)";
        averageComplexity.textContent = "O(n²)";
        worstComplexity.textContent = "O(n²)";

    }

    spaceComplexity.textContent = "O(1)";
}


function updateCounters() {

    stepCounter.textContent =
        `STEP ${currentStep} / ${sortingSteps.length}`;

    comparisonCounter.textContent =
        `COMPARISONS: ${comparisonCount}`;

    swapCounter.textContent =
        `SWAPS: ${swapCount}`;
}


function setInputState(disabled) {

    arrayInput.disabled = disabled;
    arraySize.disabled = disabled;
    generateArrayButton.disabled = disabled;
    algorithmSelect.disabled = disabled;
}


function stopAnimation() {

    if (sortTimer !== null) {
        clearTimeout(sortTimer);
        sortTimer = null;
    }
}


// 4. ARRAY RENDERING

function renderArray(
    values,
    comparing = [],
    sorted = [],
    swapping = [],
    minimumIndex = null,
    keyIndex = null
) {

    arrayStage.innerHTML = "";

    if (!values || values.length === 0) {

        arrayCount.textContent = "0 ELEMENTS";

        arrayStage.innerHTML =
            '<p class="empty-state">Your array will appear here.</p>';

        return;
    }

    const maximum = Math.max(...values);
    const minimum = Math.min(...values);

    const range = maximum - minimum || 1;

    values.forEach((value, index) => {

        const item = document.createElement("div");
        item.className = "array-bar-item";

        const bar = document.createElement("div");
        bar.className = "array-bar";

        const height = Math.max(
            12,
            35 + ((value - minimum) / range) * 65
        );

        bar.style.height = `${height}%`;
        bar.textContent = value;

        if (sorted.includes(index)) {
            bar.classList.add("is-sorted");
        }

        if (swapping.includes(index)) {
            bar.classList.add("is-swapping");
        }

        if (comparing.includes(index)) {
            bar.classList.add("is-comparing");
        }

        if (minimumIndex === index) {
            bar.classList.add("is-minimum");
        }
        if (keyIndex === index) {
    bar.classList.add("is-minimum");
}

        const label = document.createElement("span");
        label.className = "array-bar-index";
        label.textContent = index;

        item.append(bar, label);

        arrayStage.appendChild(item);
    });

    arrayCount.textContent = `${values.length} ELEMENTS`;
}


// 5. ARRAY INPUT

function generateRandomArray() {

    if (isSorting) return;

    const size = Number(arraySize.value);

    currentArray = Array.from(
        { length: size },
        () => Math.floor(Math.random() * 90) + 10
    );

    originalArray = [...currentArray];

    arrayInput.value = "";

    clearSortState();

    renderArray(currentArray);

    arrayMessage.textContent =
        "Random array generated successfully.";

    sortStatus.textContent = "Ready to sort.";
}


function useCustomArray() {

    if (isSorting) return;

    const raw = arrayInput.value.trim();

    if (!raw) {

        arrayMessage.textContent =
            "Enter numbers separated by commas.";

        return;
    }

    const parts = raw.split(",").map(value => value.trim());

    const valid =
        parts.length >= 2 &&
        parts.length <= 20 &&
        parts.every(
            value => value !== "" && Number.isFinite(Number(value))
        );

    if (!valid) {

        arrayMessage.textContent =
            "Please enter 2–20 valid numbers separated by commas.";

        return;
    }

    currentArray = parts.map(Number);

    originalArray = [...currentArray];

    clearSortState();

    renderArray(currentArray);

    arrayMessage.textContent =
        "Custom array loaded successfully.";

    sortStatus.textContent = "Ready to sort.";
}


// 6. RESET COUNTERS / STATE

function clearSortState() {

    stopAnimation();

    sortingSteps = [];

    currentStep = 0;

    comparisonCount = 0;
    swapCount = 0;

    isSorting = false;
    isPaused = false;

    setInputState(false);

    startSortButton.disabled = false;
    pauseSortButton.disabled = true;

    updateStartButtonLabel();

    updateCounters();
}


// 7. BUBBLE SORT STEP GENERATOR

function createBubbleSortSteps(values) {

    const arr = [...values];

    const steps = [];

    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {

        let swapped = false;

        for (let j = 0; j < n - i - 1; j++) {

            const sorted = Array.from(
                { length: i },
                (_, k) => n - 1 - k
            );

            steps.push({

                type: "compare",

                array: [...arr],

                comparing: [j, j + 1],

                sorted,

                message: `Comparing ${arr[j]} and ${arr[j + 1]}.`

            });


            if (arr[j] > arr[j + 1]) {

                [arr[j], arr[j + 1]] =
                    [arr[j + 1], arr[j]];

                swapped = true;

                steps.push({

                    type: "swap",

                    array: [...arr],

                    comparing: [j, j + 1],

                    sorted,

                    message: `Swapped ${arr[j]} and ${arr[j + 1]}.`

                });
            }
        }

        if (!swapped) break;
    }


    steps.push({

        type: "complete",

        array: [...arr],

        comparing: [],

        sorted: arr.map((_, index) => index),

        message: "Bubble Sort completed successfully."

    });


    return steps;
}


// 8. SELECTION SORT STEP GENERATOR

function createSelectionSortSteps(values) {

    const arr = [...values];

    const steps = [];

    const n = arr.length;


    for (let i = 0; i < n - 1; i++) {

        let minIndex = i;


        // Starting minimum

        steps.push({

            type: "minimum",

            array: [...arr],

            comparing: [],

            sorted: Array.from(
                { length: i },
                (_, k) => k
            ),

            minimumIndex: minIndex,

            message:
                `Starting pass ${i + 1}. Current minimum is ${arr[minIndex]}.`

        });


        // Find minimum element

        for (let j = i + 1; j < n; j++) {

            steps.push({

                type: "compare",

                array: [...arr],

                comparing: [minIndex, j],

                sorted: Array.from(
                    { length: i },
                    (_, k) => k
                ),

                minimumIndex: minIndex,

                message:
                    `Comparing current minimum ${arr[minIndex]} with ${arr[j]}.`

            });


            if (arr[j] < arr[minIndex]) {

                minIndex = j;

                steps.push({

                    type: "minimum",

                    array: [...arr],

                    comparing: [j],

                    sorted: Array.from(
                        { length: i },
                        (_, k) => k
                    ),

                    minimumIndex: minIndex,

                    message:
                        `New minimum found: ${arr[minIndex]}.`

                });
            }
        }


        // Swap minimum with current position

        if (minIndex !== i) {

            const oldValue = arr[i];

            [arr[i], arr[minIndex]] =
                [arr[minIndex], arr[i]];

            steps.push({

                type: "swap",

                array: [...arr],

                comparing: [i, minIndex],

                sorted: Array.from(
                    { length: i },
                    (_, k) => k
                ),

                minimumIndex: null,

                message:
                    `Placed ${arr[i]} at position ${i}; moved ${oldValue} to position ${minIndex}.`

            });

        } else {

            steps.push({

                type: "minimum",

                array: [...arr],

                comparing: [i],

                sorted: Array.from(
                    { length: i },
                    (_, k) => k
                ),

                minimumIndex: i,

                message:
                    `${arr[i]} is already the smallest element in this section.`

            });
        }
    }


    steps.push({

        type: "complete",

        array: [...arr],

        comparing: [],

        sorted: arr.map((_, index) => index),

        minimumIndex: null,

        message: "Selection Sort completed successfully."

    });


    return steps;
}
// 9. INSERTION SORT STEP GENERATOR

function createInsertionSortSteps(values) {

    const arr = [...values];
    const steps = [];

    const n = arr.length;

    for (let i = 1; i < n; i++) {

        const key = arr[i];
        let j = i - 1;

        // Pick the current key

        steps.push({

            type: "key",

            array: [...arr],

            comparing: [],

            sorted: Array.from(
                { length: i },
                (_, k) => k
            ),

            keyIndex: i,

            message: `Picked ${key} as the key.`

        });


        // Shift elements greater than key

        while (j >= 0 && arr[j] > key) {

            steps.push({

                type: "compare",

                array: [...arr],

                comparing: [j],

                sorted: Array.from(
                    { length: i },
                    (_, k) => k
                ),

                keyIndex: i,

                message: `Comparing ${arr[j]} with key ${key}.`

            });


            arr[j + 1] = arr[j];


            steps.push({

                type: "shift",

                array: [...arr],

                comparing: [j, j + 1],

                sorted: Array.from(
                    { length: i },
                    (_, k) => k
                ),

                keyIndex: null,

                message: `Shifted ${arr[j + 1]} one position to the right.`

            });


            j--;
        }


        // Insert key into correct position

        arr[j + 1] = key;


        steps.push({

            type: "insert",

            array: [...arr],

            comparing: [],

            sorted: Array.from(
                { length: i + 1 },
                (_, k) => k
            ),

            keyIndex: j + 1,

            message: `Inserted ${key} at position ${j + 1}.`

        });

    }


    steps.push({

        type: "complete",

        array: [...arr],

        comparing: [],

        sorted: arr.map((_, index) => index),

        keyIndex: null,

        message: "Insertion Sort completed successfully."

    });


    return steps;
}


// 9. ANIMATION PLAYER
function playSort() {

    if (isPaused || !isSorting) return;

    if (currentStep >= sortingSteps.length) {
        finishSort();
        return;
    }

    const step = sortingSteps[currentStep];

    if (step.type === "compare") {
        comparisonCount++;
    }

    if (step.type === "swap") {
        swapCount++;
    }

    renderArray(
        step.array,
        step.comparing || [],
        step.sorted || [],
        (step.type === "swap" || step.type === "shift")
            ? (step.comparing || [])
            : [],
        step.minimumIndex ?? null,
        step.keyIndex ?? null
    );

    currentStep++;

    updateCounters();

    sortStatus.textContent = step.message;

    const speed = Number(sortSpeed.value);
    const delay = 1100 - speed * 180;

    sortTimer = setTimeout(() => {
        sortTimer = null;

        if (!isPaused && isSorting) {
            playSort();
        }
    }, delay);
}


// 10. START / RESUME

function startSorting() {

    // Resume sorting

    if (isPaused) {

        isPaused = false;

        startSortButton.disabled = true;

        startSortButton.textContent = "Sorting...";

        pauseSortButton.disabled = false;

        playSort();

        return;
    }


    if (isSorting) return;


    if (currentArray.length < 2) {

        sortStatus.textContent =
            "Generate an array or enter at least two numbers first.";

        return;
    }


    originalArray = [...currentArray];


   if (algorithmSelect.value === "selection") {

    sortingSteps = createSelectionSortSteps(originalArray);

} else if (algorithmSelect.value === "insertion") {

    sortingSteps = createInsertionSortSteps(originalArray);

} else {

    sortingSteps = createBubbleSortSteps(originalArray);
}


    currentStep = 0;

    comparisonCount = 0;
    swapCount = 0;

    isSorting = true;
    isPaused = false;


    setInputState(true);

    startSortButton.disabled = true;

    startSortButton.textContent = "Sorting...";

    pauseSortButton.disabled = false;


    updateCounters();

    sortStatus.textContent =
        `${getAlgorithmName()} started.`;


    playSort();
}


// 11. PAUSE

function pauseSorting() {

    if (!isSorting || isPaused) return;

    stopAnimation();

    isPaused = true;

    startSortButton.disabled = false;

    startSortButton.textContent = "Resume Sorting";

    pauseSortButton.disabled = true;

    sortStatus.textContent = "Sorting paused.";
}


// 12. FINISH

function finishSort() {

    stopAnimation();

    isSorting = false;
    isPaused = false;

    setInputState(false);


    currentArray = [
        ...sortingSteps[sortingSteps.length - 1].array
    ];


    renderArray(
        currentArray,
        [],
        currentArray.map((_, index) => index)
    );


    startSortButton.disabled = false;

    pauseSortButton.disabled = true;

    updateStartButtonLabel();

    sortStatus.textContent =
        `${getAlgorithmName()} completed successfully.`;
}


// 13. RESET

function resetSorting() {

    stopAnimation();

    isSorting = false;
    isPaused = false;

    currentStep = 0;

    comparisonCount = 0;
    swapCount = 0;

    sortingSteps = [];


    currentArray = [...originalArray];

    renderArray(currentArray);


    setInputState(false);

    startSortButton.disabled = false;

    pauseSortButton.disabled = true;

    updateStartButtonLabel();

    updateCounters();

    sortStatus.textContent =
        "Array reset. Ready to sort.";
}


// 14. EVENT LISTENERS

generateArrayButton.addEventListener(
    "click",
    generateRandomArray
);


arraySize.addEventListener("input", () => {

    arraySizeValue.textContent = arraySize.value;

});


arrayForm.addEventListener("submit", event => {

    event.preventDefault();

    useCustomArray();

});


startSortButton.addEventListener(
    "click",
    startSorting
);


pauseSortButton.addEventListener(
    "click",
    pauseSorting
);


resetSortButton.addEventListener(
    "click",
    resetSorting
);


algorithmSelect.addEventListener("change", () => {

    if (isSorting) {
        resetSorting();
    }

    updateStartButtonLabel();

    updateComplexity();

    sortStatus.textContent =
        `${getAlgorithmName()} selected.`;

});


// 15. INITIALISE

arraySizeValue.textContent = arraySize.value;

renderArray(currentArray);

updateStartButtonLabel();

updateComplexity();

updateCounters();

pauseSortButton.disabled = true;
// ============================================
// ALGOLAB — SEARCHING VISUALISER
// LINEAR SEARCH + BINARY SEARCH
// ============================================

// 16. SEARCH DOM ELEMENTS

const searchForm = document.getElementById("searchForm");
const searchArrayInput = document.getElementById("searchArrayInput");
const searchTargetInput = document.getElementById("searchTarget");

const generateSearchArrayButton =
    document.getElementById("generateSearchArray");

const searchArrayMessage =
    document.getElementById("searchArrayMessage");

const searchArrayCount =
    document.getElementById("searchArrayCount");

const searchArrayStage =
    document.getElementById("searchArrayStage");

const searchAlgorithmSelect =
    document.getElementById("searchAlgorithmSelect");

const startSearchButton =
    document.getElementById("startSearch");

const pauseSearchButton =
    document.getElementById("pauseSearch");

const resetSearchButton =
    document.getElementById("resetSearch");

const searchSpeed =
    document.getElementById("searchSpeed");

const searchStatus =
    document.getElementById("searchStatus");

const searchStepCounter =
    document.getElementById("searchStepCounter");

const searchComparisonCounter =
    document.getElementById("searchComparisonCounter");

const searchResult =
    document.getElementById("searchResult");

const searchBestComplexity =
    document.getElementById("searchBestComplexity");

const searchAverageComplexity =
    document.getElementById("searchAverageComplexity");

const searchWorstComplexity =
    document.getElementById("searchWorstComplexity");

const searchSpaceComplexity =
    document.getElementById("searchSpaceComplexity");


// 17. SEARCH STATE

let searchArray = [12, 8, 23, 4, 16, 11, 19, 7];

let originalSearchArray = [...searchArray];

let searchingSteps = [];

let currentSearchStep = 0;

let searchTimer = null;

let isSearching = false;

let isSearchPaused = false;

let searchComparisonCount = 0;


// 18. SEARCH HELPERS

function getSearchAlgorithmName() {

    return searchAlgorithmSelect.value === "binary"
        ? "Binary Search"
        : "Linear Search";

}


function updateSearchButtonLabel() {

    startSearchButton.textContent =
        `Start ${getSearchAlgorithmName()} →`;

}


function updateSearchComplexity() {

    if (searchAlgorithmSelect.value === "binary") {

        searchBestComplexity.textContent = "O(1)";
        searchAverageComplexity.textContent = "O(log n)";
        searchWorstComplexity.textContent = "O(log n)";

    } else {

        searchBestComplexity.textContent = "O(1)";
        searchAverageComplexity.textContent = "O(n)";
        searchWorstComplexity.textContent = "O(n)";

    }

    searchSpaceComplexity.textContent = "O(1)";

}


function updateSearchCounters() {

    searchStepCounter.textContent =
        `STEP ${currentSearchStep} / ${searchingSteps.length}`;

    searchComparisonCounter.textContent =
        `COMPARISONS: ${searchComparisonCount}`;

}


function stopSearchAnimation() {

    if (searchTimer !== null) {

        clearTimeout(searchTimer);
        searchTimer = null;

    }

}


function setSearchInputState(disabled) {

    searchArrayInput.disabled = disabled;
    searchTargetInput.disabled = disabled;

    generateSearchArrayButton.disabled = disabled;
    searchAlgorithmSelect.disabled = disabled;

}


// 19. SEARCH ARRAY RENDERING

function renderSearchArray(
    values,
    currentIndex = null,
    foundIndex = null,
    eliminated = []
) {

    searchArrayStage.innerHTML = "";

    if (!values || values.length === 0) {

        searchArrayCount.textContent = "0 ELEMENTS";

        searchArrayStage.innerHTML =
            '<p class="empty-state">Your array will appear here.</p>';

        return;

    }

    const maximum = Math.max(...values);
    const minimum = Math.min(...values);

    const range = maximum - minimum || 1;

    values.forEach((value, index) => {

        const item = document.createElement("div");

        item.className = "array-bar-item";

        const bar = document.createElement("div");

        bar.className = "array-bar";

        const height = Math.max(
            12,
            35 + ((value - minimum) / range) * 65
        );

        bar.style.height = `${height}%`;

        bar.textContent = value;

        if (eliminated.includes(index)) {
            bar.classList.add("is-search-eliminated");
        }

        if (currentIndex === index) {
            bar.classList.add("is-search-current");
        }

        if (foundIndex === index) {
            bar.classList.add("is-search-found");
        }

        const label = document.createElement("span");

        label.className = "array-bar-index";

        label.textContent = index;

        item.append(bar, label);

        searchArrayStage.appendChild(item);

    });

    searchArrayCount.textContent =
        `${values.length} ELEMENTS`;

}


// 20. LOAD AND GENERATE ARRAY

function clearSearchState() {

    stopSearchAnimation();

    searchingSteps = [];

    currentSearchStep = 0;

    searchComparisonCount = 0;

    isSearching = false;

    isSearchPaused = false;

    setSearchInputState(false);

    startSearchButton.disabled = false;

    pauseSearchButton.disabled = true;

    updateSearchButtonLabel();

    searchResult.textContent = "RESULT: NOT STARTED";

    updateSearchCounters();

}


function loadSearchArray(values, message) {

    searchArray = [...values];

    originalSearchArray = [...values];

    clearSearchState();

    renderSearchArray(searchArray);

    searchArrayMessage.textContent = message;

    searchStatus.textContent = "Ready to search.";

}


function generateRandomSearchArray() {

    if (isSearching) return;

    // If custom values are entered, load them
    if (searchArrayInput.value.trim() !== "") {
        useCustomSearchArray();
        return;
    }

    // Otherwise, generate a random array
    const values = Array.from(
        { length: 8 },
        () => Math.floor(Math.random() * 90) + 10
    );

    loadSearchArray(
        values,
        "Random search array generated successfully."
    );

}


function useCustomSearchArray() {

    if (isSearching) return;

    const raw = searchArrayInput.value.trim();

    if (!raw) {

        searchArrayMessage.textContent =
            "Enter numbers separated by commas.";

        return;

    }

    const parts = raw.split(",").map(value => value.trim());

    const valid =
        parts.length >= 2 &&
        parts.length <= 20 &&
        parts.every(
            value => value !== "" && Number.isFinite(Number(value))
        );

    if (!valid) {

        searchArrayMessage.textContent =
            "Please enter 2–20 valid numbers separated by commas.";

        return;

    }

    const values = parts.map(Number);

    loadSearchArray(
        values,
        "Custom search array loaded successfully."
    );

}


// 21. LINEAR SEARCH

function createLinearSearchSteps(values, target) {

    const steps = [];

    for (let i = 0; i < values.length; i++) {

        steps.push({

            type: "compare",

            array: [...values],

            currentIndex: i,

            eliminated: [],

            message:
                `Checking index ${i}: comparing ${values[i]} with ${target}.`

        });

        if (values[i] === target) {

            steps.push({

                type: "found",

                array: [...values],

                foundIndex: i,

                eliminated: [],

                message: `Target ${target} found at index ${i}.`

            });

            return steps;

        }

    }

    steps.push({

        type: "not-found",

        array: [...values],

        eliminated: [],

        message: `Target ${target} was not found.`

    });

    return steps;

}


// 22. BINARY SEARCH

function createBinarySearchSteps(values, target) {

    const steps = [];

    let low = 0;

    let high = values.length - 1;

    while (low <= high) {

        const mid = Math.floor((low + high) / 2);

        const eliminated = values
            .map((_, index) => index)
            .filter(index => index < low || index > high);

        steps.push({

            type: "compare",

            array: [...values],

            currentIndex: mid,

            eliminated,

            message:
                `Low = ${low}, High = ${high}, Mid = ${mid}. Checking ${values[mid]}.`

        });

        if (values[mid] === target) {

            steps.push({

                type: "found",

                array: [...values],

                foundIndex: mid,

                eliminated,

                message: `Target ${target} found at index ${mid}.`

            });

            return steps;

        }

        if (values[mid] < target) {

            low = mid + 1;

        } else {

            high = mid - 1;

        }

        steps.push({

            type: "eliminate",

            array: [...values],

            eliminated: values
                .map((_, index) => index)
                .filter(index => index < low || index > high),

            message:
                `Eliminating the unnecessary half of the array.`

        });

    }

    steps.push({

        type: "not-found",

        array: [...values],

        eliminated: values.map((_, index) => index),

        message: `Target ${target} was not found.`

    });

    return steps;

}


// 23. SEARCH ANIMATION

function playSearch() {

    if (isSearchPaused || !isSearching) return;

    if (currentSearchStep >= searchingSteps.length) {

        finishSearch();

        return;

    }

    const step = searchingSteps[currentSearchStep];

    if (step.type === "compare") {

        searchComparisonCount++;

    }

    renderSearchArray(
        step.array,
        step.currentIndex ?? null,
        step.foundIndex ?? null,
        step.eliminated || []
    );

    currentSearchStep++;

    updateSearchCounters();

    searchStatus.textContent = step.message;

    if (step.type === "found") {

        searchResult.textContent =
            `RESULT: FOUND AT INDEX ${step.foundIndex}`;

    }

    if (step.type === "not-found") {

        searchResult.textContent = "RESULT: NOT FOUND";

    }

    const delay = 1100 - Number(searchSpeed.value) * 180;

    searchTimer = setTimeout(() => {

        searchTimer = null;

        if (!isSearchPaused && isSearching) {

            playSearch();

        }

    }, delay);

}


// 24. FINISH SEARCH

function finishSearch() {

    stopSearchAnimation();

    isSearching = false;

    isSearchPaused = false;

    setSearchInputState(false);

    startSearchButton.disabled = false;

    pauseSearchButton.disabled = true;

    updateSearchButtonLabel();

    searchStatus.textContent = "Search completed.";

}


// 25. START SEARCH

function startSearching() {

    // Resume

    if (isSearchPaused) {

        isSearchPaused = false;

        startSearchButton.disabled = true;

        startSearchButton.textContent = "Searching...";

        pauseSearchButton.disabled = false;

        playSearch();

        return;

    }

    if (isSearching) return;

    const rawTarget = searchTargetInput.value.trim();

    if (
        rawTarget === "" ||
        !Number.isFinite(Number(rawTarget))
    ) {

        searchStatus.textContent =
            "Enter a valid target value first.";

        searchTargetInput.focus();

        return;

    }

    const target = Number(rawTarget);

    if (searchAlgorithmSelect.value === "binary") {

        const isAscending = searchArray.every(
            (value, index) =>
                index === 0 || searchArray[index - 1] <= value
        );

        if (!isAscending) {

            searchStatus.textContent =
                "Binary Search requires an ascending array.";

            searchArrayMessage.textContent =
                "Your array is not sorted in ascending order.";

            return;

        }

        searchingSteps =
            createBinarySearchSteps(searchArray, target);

    } else {

        searchingSteps =
            createLinearSearchSteps(searchArray, target);

    }

    currentSearchStep = 0;

    searchComparisonCount = 0;

    searchResult.textContent = "RESULT: SEARCHING";

    isSearching = true;

    isSearchPaused = false;

    setSearchInputState(true);

    startSearchButton.disabled = true;

    startSearchButton.textContent = "Searching...";

    pauseSearchButton.disabled = false;

    updateSearchCounters();

    searchStatus.textContent =
        `${getSearchAlgorithmName()} started.`;

    playSearch();

}


// 26. PAUSE SEARCH

function pauseSearching() {

    if (!isSearching || isSearchPaused) return;

    stopSearchAnimation();

    isSearchPaused = true;

    startSearchButton.disabled = false;

    startSearchButton.textContent = "Resume Search";

    pauseSearchButton.disabled = true;

    searchStatus.textContent = "Search paused.";

}


// 27. RESET SEARCH

function resetSearching() {

    stopSearchAnimation();

    isSearching = false;

    isSearchPaused = false;

    currentSearchStep = 0;

    searchComparisonCount = 0;

    searchingSteps = [];

    searchArray = [...originalSearchArray];

    setSearchInputState(false);

    startSearchButton.disabled = false;

    pauseSearchButton.disabled = true;

    updateSearchButtonLabel();

    renderSearchArray(searchArray);

    updateSearchCounters();

    searchResult.textContent = "RESULT: NOT STARTED";

    searchStatus.textContent =
        "Array reset. Ready to search.";

}


// 28. EVENT LISTENERS

searchForm.addEventListener("submit", event => {

    event.preventDefault();

    useCustomSearchArray();

});


generateSearchArrayButton.addEventListener(
    "click",
    generateRandomSearchArray
);


startSearchButton.addEventListener(
    "click",
    startSearching
);


pauseSearchButton.addEventListener(
    "click",
    pauseSearching
);


resetSearchButton.addEventListener(
    "click",
    resetSearching
);


searchAlgorithmSelect.addEventListener("change", () => {

    if (isSearching) {

        resetSearching();

    }

    updateSearchButtonLabel();

    updateSearchComplexity();

    searchResult.textContent = "RESULT: NOT STARTED";

    searchStatus.textContent =
        `${getSearchAlgorithmName()} selected.`;

});


// 29. INITIALISE SEARCH VISUALISER

renderSearchArray(searchArray);

updateSearchButtonLabel();

updateSearchComplexity();

updateSearchCounters();

pauseSearchButton.disabled = true;