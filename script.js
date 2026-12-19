// ============================================
// ALGOLAB — ARRAY SORTING VISUALISER
// ============================================

// ============================================
// SHARED INPUT VALIDATION
// ============================================

// Accept ordinary signed decimal numbers only.
// Examples: 12, -5, +3, 2.5, .75, -0.5
// Reject: empty values, 0x10, 1e3, Infinity, NaN.
function isValidDecimalNumber(value) {
    const text = String(value).trim();
    const decimalPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

    return decimalPattern.test(text) && Number.isFinite(Number(text));
}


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
const previousSortStepButton = document.getElementById("previousSortStep");
const nextSortStepButton = document.getElementById("nextSortStep");
const sortSpeed = document.getElementById("sortSpeed");
const sortStatus = document.getElementById("sortStatus");

const sortCodeTitle = document.getElementById("sortCodeTitle");
const sortCodePanel = document.getElementById("sortCodePanel");
const sortCodeExplanation = document.getElementById("sortCodeExplanation");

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
let currentStep = -1;

let sortTimer = null;

let isSorting = false;
let isPaused = false;

let comparisonCount = 0;
let swapCount = 0;


// 3. CODE EXPLANATION PANEL

function getAlgorithmName() {
    if (algorithmSelect.value === "selection") {
        return "Selection Sort";
    }

    if (algorithmSelect.value === "insertion") {
        return "Insertion Sort";
    }

    return "Bubble Sort";
}


const sortingPseudocode = {
    bubble: [
        "for i = 0 to n - 2",
        "    for j = 0 to n - i - 2",
        "        if arr[j] > arr[j + 1]",
        "            swap(arr[j], arr[j + 1])",
        "        end if",
        "    end for",
        "end for"
    ],

    selection: [
        "for i = 0 to n - 2",
        "    minIndex = i",
        "    for j = i + 1 to n - 1",
        "        if arr[j] < arr[minIndex]",
        "            minIndex = j",
        "        end if",
        "    end for",
        "    swap(arr[i], arr[minIndex])",
        "end for"
    ],

    insertion: [
        "for i = 1 to n - 1",
        "    key = arr[i]",
        "    j = i - 1",
        "    while j >= 0 and arr[j] > key",
        "        arr[j + 1] = arr[j]",
        "        j = j - 1",
        "    arr[j + 1] = key",
        "end for"
    ]
};


function getSortCodeLine(step) {
    const algorithm = algorithmSelect.value;

    if (algorithm === "bubble") {
        return {
            compare: 3,
            swap: 4,
            complete: 7
        }[step.type] || 1;
    }

    if (algorithm === "selection") {
        if (step.type === "minimum") return 2;
        if (step.type === "compare") return 4;
        if (step.type === "swap") return 8;
        if (step.type === "complete") return 9;
        return 1;
    }

    if (step.type === "key") return 2;
    if (step.type === "compare") return 4;
    if (step.type === "shift") return 5;
    if (step.type === "insert") return 7;
    if (step.type === "complete") return 8;

    return 1;
}


function renderSortPseudocode(
    activeLine = null,
    explanation = "Choose an algorithm and start the visualisation."
) {
    const algorithm = algorithmSelect.value;
    const lines = sortingPseudocode[algorithm];

    sortCodeTitle.textContent = getAlgorithmName();
    sortCodePanel.innerHTML = "";

    lines.forEach((line, index) => {
        const row = document.createElement("span");
        row.className = "code-line";

        if (activeLine === index + 1) {
            row.classList.add("is-active");
        }

        const number = document.createElement("span");
        number.className = "code-line-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const content = document.createElement("span");
        content.className = "code-line-content";
        content.textContent = line;

        row.append(number, content);
        sortCodePanel.appendChild(row);
    });

    sortCodeExplanation.textContent = explanation;
}


function updateSortCodeHighlight(step) {
    renderSortPseudocode(
        getSortCodeLine(step),
        step.message || "Following the current algorithm step."
    );
}


function updateStartButtonLabel() {
    startSortButton.textContent = `Start ${getAlgorithmName()} →`;
}


// 4. COMPLEXITY

function updateComplexity() {
    const algorithm = algorithmSelect.value;

    if (algorithm === "bubble") {
        bestComplexity.textContent = "O(n)";
        averageComplexity.textContent = "O(n²)";
        worstComplexity.textContent = "O(n²)";
    }
    else if (algorithm === "selection") {
        bestComplexity.textContent = "O(n²)";
        averageComplexity.textContent = "O(n²)";
        worstComplexity.textContent = "O(n²)";
    }
    else {
        bestComplexity.textContent = "O(n)";
        averageComplexity.textContent = "O(n²)";
        worstComplexity.textContent = "O(n²)";
    }

    spaceComplexity.textContent = "O(1)";
}


function updateCounters() {
    stepCounter.textContent =
        `STEP ${Math.max(0, currentStep + 1)} / ${sortingSteps.length}`;

    comparisonCounter.textContent =
        `COMPARISONS: ${comparisonCount}`;

    swapCounter.textContent =
        `SWAPS: ${swapCount}`;
}


function updateSortStepButtons() {
    const hasSteps = sortingSteps.length > 0;

    previousSortStepButton.disabled =
        !hasSteps || currentStep <= 0;

    nextSortStepButton.disabled =
        !hasSteps || currentStep >= sortingSteps.length - 1;
}


function displaySortStep(stepIndex) {
    if (stepIndex < 0 || stepIndex >= sortingSteps.length) return;

    currentStep = stepIndex;

    const step = sortingSteps[stepIndex];

    comparisonCount = 0;
    swapCount = 0;

    for (let i = 0; i <= stepIndex; i++) {
        if (sortingSteps[i].type === "compare") {
            comparisonCount++;
        }

        if (sortingSteps[i].type === "swap") {
            swapCount++;
        }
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

    updateSortCodeHighlight(step);
    updateCounters();
    updateSortStepButtons();

    sortStatus.textContent = step.message;
}


function pauseForManualNavigation() {
    stopAnimation();

    isSorting = true;
    isPaused = true;

    setInputState(true);

    startSortButton.disabled = false;
    startSortButton.textContent = "Resume Sorting";

    pauseSortButton.disabled = true;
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


// ============================================
// 5. ARRAY RENDERING
// ============================================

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

        if (minimumIndex === index || keyIndex === index) {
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


// ============================================
// 6. ARRAY INPUT
// ============================================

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
        parts.every(isValidDecimalNumber);

    if (!valid) {
        arrayMessage.textContent =
            "Enter 2–20 numbers separated by commas. Decimals and negative values are allowed; empty entries and formats like 1e3 or 0x10 are not.";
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


// ============================================
// 7. RESET SORT STATE
// ============================================

function clearSortState() {
    stopAnimation();

    sortingSteps = [];
    currentStep = -1;

    comparisonCount = 0;
    swapCount = 0;

    isSorting = false;
    isPaused = false;

    setInputState(false);

    startSortButton.disabled = false;
    pauseSortButton.disabled = true;

    previousSortStepButton.disabled = true;
    nextSortStepButton.disabled = true;

    updateStartButtonLabel();
    updateCounters();
}


// ============================================
// 8. BUBBLE SORT STEP GENERATOR
// ============================================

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


// ============================================
// 9. SELECTION SORT STEP GENERATOR
// ============================================

function createSelectionSortSteps(values) {
    const arr = [...values];
    const steps = [];
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
        let minIndex = i;

        steps.push({
            type: "minimum",
            array: [...arr],
            comparing: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            minimumIndex: minIndex,
            message:
                `Starting pass ${i + 1}. Current minimum is ${arr[minIndex]}.`
        });

        for (let j = i + 1; j < n; j++) {
            steps.push({
                type: "compare",
                array: [...arr],
                comparing: [minIndex, j],
                sorted: Array.from({ length: i }, (_, k) => k),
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
                    sorted: Array.from({ length: i }, (_, k) => k),
                    minimumIndex: minIndex,
                    message: `New minimum found: ${arr[minIndex]}.`
                });
            }
        }

        if (minIndex !== i) {
            const oldValue = arr[i];

            [arr[i], arr[minIndex]] =
                [arr[minIndex], arr[i]];

            steps.push({
                type: "swap",
                array: [...arr],
                comparing: [i, minIndex],
                sorted: Array.from({ length: i }, (_, k) => k),
                minimumIndex: null,
                message:
                    `Placed ${arr[i]} at position ${i}; moved ${oldValue} to position ${minIndex}.`
            });
        }
        else {
            steps.push({
                type: "minimum",
                array: [...arr],
                comparing: [i],
                sorted: Array.from({ length: i }, (_, k) => k),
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
// ============================================
// 10. INSERTION SORT STEP GENERATOR
// ============================================

function createInsertionSortSteps(values) {
    const arr = [...values];
    const steps = [];
    const n = arr.length;

    for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;

        steps.push({
            type: "key",
            array: [...arr],
            comparing: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            keyIndex: i,
            message: `Picked ${key} as the key.`
        });

        while (j >= 0 && arr[j] > key) {
            steps.push({
                type: "compare",
                array: [...arr],
                comparing: [j, j + 1],
                sorted: Array.from({ length: i }, (_, k) => k),
                keyIndex: i,
                message: `Comparing ${arr[j]} with key ${key}.`
            });

            arr[j + 1] = arr[j];

            steps.push({
                type: "shift",
                array: [...arr],
                comparing: [j, j + 1],
                sorted: Array.from({ length: i }, (_, k) => k),
                keyIndex: null,
                message: `Shifted ${arr[j + 1]} one position to the right.`
            });

            j--;
        }

        arr[j + 1] = key;

        steps.push({
            type: "insert",
            array: [...arr],
            comparing: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            keyIndex: j + 1,
            message: `Inserted key ${key} at index ${j + 1}.`
        });
    }

    steps.push({
        type: "complete",
        array: [...arr],
        comparing: [],
        sorted: arr.map((_, index) => index),
        message: "Insertion Sort completed successfully."
    });

    return steps;
}


// ============================================
// 11. SORT ANIMATION PLAYER
// ============================================

function playSort() {
    if (isPaused || !isSorting) return;

    const nextIndex = currentStep + 1;

    if (nextIndex >= sortingSteps.length) {
        finishSort();
        return;
    }

    displaySortStep(nextIndex);

    const speed = Number(sortSpeed.value);
    const delay = 1100 - speed * 180;

    sortTimer = setTimeout(() => {
        sortTimer = null;

        if (!isPaused && isSorting) {
            playSort();
        }
    }, delay);
}


// ============================================
// 12. START / RESUME SORTING
// ============================================

function startSorting() {
    if (isPaused && sortingSteps.length) {
        isPaused = false;
        isSorting = true;

        startSortButton.disabled = true;
        startSortButton.textContent = "Sorting...";
        pauseSortButton.disabled = false;

        playSort();
        return;
    }

    if (isSorting) return;

    if (!currentArray || currentArray.length < 2) {
        sortStatus.textContent =
            "Generate an array or enter at least two numbers first.";
        return;
    }

    

    if (algorithmSelect.value === "selection") {
        sortingSteps = createSelectionSortSteps(originalArray);
    }
    else if (algorithmSelect.value === "insertion") {
        sortingSteps = createInsertionSortSteps(originalArray);
    }
    else {
        sortingSteps = createBubbleSortSteps(originalArray);
    }

    currentStep = -1;
    comparisonCount = 0;
    swapCount = 0;

    isSorting = true;
    isPaused = false;

    setInputState(true);

    startSortButton.disabled = true;
    startSortButton.textContent = "Sorting...";
    pauseSortButton.disabled = false;

    updateCounters();
    updateSortStepButtons();

    sortStatus.textContent = `${getAlgorithmName()} started.`;

    playSort();
}


// ============================================
// 13. PAUSE SORTING
// ============================================

function pauseSorting() {
    if (!isSorting || isPaused) return;

    stopAnimation();

    isPaused = true;

    startSortButton.disabled = false;
    startSortButton.textContent = "Resume Sorting";

    pauseSortButton.disabled = true;

    sortStatus.textContent = "Sorting paused.";
}


// ============================================
// 14. FINISH SORTING
// ============================================

function finishSort() {
    stopAnimation();

    isSorting = false;
    isPaused = false;

    setInputState(false);

    if (sortingSteps.length) {
        currentStep = sortingSteps.length - 1;

        const finalStep = sortingSteps[currentStep];

        currentArray = [...finalStep.array];

        renderArray(
            currentArray,
            [],
            currentArray.map((_, index) => index)
        );

        updateSortCodeHighlight(finalStep);
    }

    startSortButton.disabled = false;
    pauseSortButton.disabled = true;

    updateStartButtonLabel();
    updateCounters();
    updateSortStepButtons();

    sortStatus.textContent =
        `${getAlgorithmName()} completed successfully.`;
}


// ============================================
// 15. RESET SORTING
// ============================================

function resetSorting() {
    stopAnimation();

    isSorting = false;
    isPaused = false;

    currentStep = -1;
    comparisonCount = 0;
    swapCount = 0;

    sortingSteps = [];
    currentArray = [...originalArray];

    renderArray(currentArray);

    setInputState(false);

    startSortButton.disabled = false;
    pauseSortButton.disabled = true;

    previousSortStepButton.disabled = true;
    nextSortStepButton.disabled = true;

    updateStartButtonLabel();
    updateCounters();

    renderSortPseudocode();

    sortStatus.textContent =
        "Array reset. Ready to sort.";
}


// ============================================
// 16. PREVIOUS / NEXT NAVIGATION
// ============================================

function showPreviousSortStep() {
    if (!sortingSteps.length || currentStep <= 0) return;

    pauseForManualNavigation();

    displaySortStep(currentStep - 1);
}


function showNextSortStep() {
    if (
        !sortingSteps.length ||
        currentStep >= sortingSteps.length - 1
    ) return;

    pauseForManualNavigation();

    displaySortStep(currentStep + 1);

    if (currentStep === sortingSteps.length - 1) {
        isSorting = false;
        isPaused = false;

        setInputState(false);

        startSortButton.disabled = false;
        pauseSortButton.disabled = true;

        updateStartButtonLabel();

        sortStatus.textContent =
            `${getAlgorithmName()} completed successfully.`;
    }
}


// ============================================
// 17. SORT EVENT LISTENERS
// ============================================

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

previousSortStepButton.addEventListener(
    "click",
    showPreviousSortStep
);

nextSortStepButton.addEventListener(
    "click",
    showNextSortStep
);

algorithmSelect.addEventListener("change", () => {

    // Always restore the user's original array
    resetSorting();

    // Update algorithm-specific information
    updateStartButtonLabel();
    updateComplexity();
    renderSortPseudocode();

    sortStatus.textContent =
        `${getAlgorithmName()} selected. Ready to sort.`;
});


// ============================================
// 18. INITIALISE SORT VISUALISER
// ============================================

arraySizeValue.textContent = arraySize.value;

renderArray(currentArray);

updateStartButtonLabel();
updateComplexity();
updateCounters();

renderSortPseudocode();

pauseSortButton.disabled = true;
previousSortStepButton.disabled = true;
nextSortStepButton.disabled = true;
// ============================================
// 19. SEARCHING VISUALISER — DOM ELEMENTS
// ============================================

const searchForm =
    document.getElementById("searchForm");

const searchArrayInput =
    document.getElementById("searchArrayInput");

const searchTargetInput =
    document.getElementById("searchTarget");

const searchAlgorithmSelect =
    document.getElementById("searchAlgorithm");

const generateSearchArrayButton =
    document.getElementById("generateSearchArray");

const searchArrayStage =
    document.getElementById("searchArrayStage");

const searchArrayCount =
    document.getElementById("searchArrayCount");

const searchArrayMessage =
    document.getElementById("searchArrayMessage");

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


// ============================================
// 20. SEARCH STATE
// ============================================

let searchArray = [12, 8, 23, 4, 16, 11, 19, 7];
let originalSearchArray = [...searchArray];

let searchingSteps = [];
let currentSearchStep = 0;

let searchTimer = null;

let isSearching = false;
let isSearchPaused = false;

let searchComparisonCount = 0;


// ============================================
// 21. SEARCH HELPERS
// ============================================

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


// ============================================
// 22. SEARCH ARRAY RENDERING
// ============================================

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


// ============================================
// 23. SEARCH ARRAY LOADING
// ============================================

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

    if (searchArrayInput.value.trim() !== "") {
        useCustomSearchArray();
        return;
    }

    const values = Array.from(
        { length: 8 },
        () => Math.floor(Math.random() * 90) + 10
    );

    loadSearchArray(
        values,
        "Random search array generated successfully."
    );
}


// UPDATED: stricter custom search-array validation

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
        parts.every(isValidDecimalNumber);

    if (!valid) {
        searchArrayMessage.textContent =
            "Enter 2–20 numbers separated by commas. Decimals and negative values are allowed; empty entries and formats like 1e3 or 0x10 are not.";
        return;
    }

    const values = parts.map(Number);

    loadSearchArray(
        values,
        "Custom search array loaded successfully."
    );
}


// ============================================
// 24. LINEAR SEARCH STEP GENERATOR
// ============================================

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
                message:
                    `Target ${target} found at index ${i}.`
            });

            return steps;
        }
    }

    steps.push({
        type: "not-found",
        array: [...values],
        eliminated: [],
        message:
            `Target ${target} was not found.`
    });

    return steps;
}


// ============================================
// 25. BINARY SEARCH STEP GENERATOR
// ============================================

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
                message:
                    `Target ${target} found at index ${mid}.`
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
                "Eliminating the unnecessary half of the array."
        });
    }

    steps.push({
        type: "not-found",
        array: [...values],
        eliminated: values.map((_, index) => index),
        message:
            `Target ${target} was not found.`
    });

    return steps;
}
// ============================================
// 26. SEARCH ANIMATION PLAYER
// ============================================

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
        step.eliminated ?? []
    );

    currentSearchStep++;

    updateSearchCounters();

    searchStatus.textContent = step.message;

    if (step.type === "found") {
        searchResult.textContent =
            `RESULT: FOUND AT INDEX ${step.foundIndex}`;
    } else if (step.type === "not-found") {
        searchResult.textContent = "RESULT: NOT FOUND";
    }

    if (currentSearchStep >= searchingSteps.length) {
        finishSearch();
        return;
    }

    const delay =
        1100 - Number(searchSpeed.value) * 180;

    searchTimer = setTimeout(playSearch, delay);
}


// ============================================
// 27. FINISH SEARCH
// ============================================

function finishSearch() {
    stopSearchAnimation();

    isSearching = false;
    isSearchPaused = false;

    setSearchInputState(false);

    startSearchButton.disabled = false;
    pauseSearchButton.disabled = true;

    startSearchButton.textContent = "Start Again →";

    searchStatus.textContent = "Search completed.";
}


// ============================================
// 28. START SEARCH
// ============================================

function startSearching() {
    // Resume an already paused search
    if (isSearchPaused) {
        isSearchPaused = false;
        isSearching = true;

        pauseSearchButton.textContent = "Pause";
        startSearchButton.disabled = true;

        playSearch();
        return;
    }

    if (isSearching) return;

    const rawTarget = searchTargetInput.value.trim();

    if (!isValidDecimalNumber(rawTarget)) {
        searchStatus.textContent =
            "Please enter a valid decimal number as the target.";

        searchResult.textContent = "RESULT: INVALID TARGET";
        return;
    }

    const target = Number(rawTarget);

    // Binary Search requires an ascending array
    if (searchAlgorithmSelect.value === "binary") {
        const isAscending = searchArray.every(
            (value, index) =>
                index === 0 ||
                searchArray[index - 1] <= value
        );

        if (!isAscending) {
            searchStatus.textContent =
                "Binary Search requires an ascending array. Please enter or generate a sorted array.";

            searchResult.textContent =
                "RESULT: ARRAY NOT SORTED";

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

    isSearching = true;
    isSearchPaused = false;

    setSearchInputState(true);

    startSearchButton.disabled = true;
    pauseSearchButton.disabled = false;
    pauseSearchButton.textContent = "Pause";

    searchResult.textContent = "RESULT: SEARCHING";

    updateSearchCounters();

    searchStatus.textContent =
        `${getSearchAlgorithmName()} started.`;

    playSearch();
}


// ============================================
// 29. PAUSE AND RESUME SEARCH
// ============================================

function pauseSearching() {
    if (!isSearching && !isSearchPaused) return;

    if (isSearchPaused) {
        isSearchPaused = false;
        isSearching = true;

        pauseSearchButton.textContent = "Pause";

        playSearch();
        return;
    }

    isSearchPaused = true;
    isSearching = false;

    stopSearchAnimation();

    pauseSearchButton.textContent = "Resume";

    searchStatus.textContent = "Search paused.";
}


// ============================================
// 30. RESET SEARCH
// ============================================

function resetSearching() {
    clearSearchState();

    searchArray = [...originalSearchArray];

    renderSearchArray(searchArray);

    searchStatus.textContent = "Search reset.";
    searchArrayMessage.textContent =
        "Array restored to its original state.";
}


// ============================================
// 31. SEARCH EVENT LISTENERS
// ============================================

if (searchForm) {
    searchForm.addEventListener("submit", event => {
        event.preventDefault();
        useCustomSearchArray();
    });
}

if (generateSearchArrayButton) {
    generateSearchArrayButton.addEventListener(
        "click",
        generateRandomSearchArray
    );
}

if (startSearchButton) {
    startSearchButton.addEventListener(
        "click",
        startSearching
    );
}

if (pauseSearchButton) {
    pauseSearchButton.addEventListener(
        "click",
        pauseSearching
    );
}

if (resetSearchButton) {
    resetSearchButton.addEventListener(
        "click",
        resetSearching
    );
}

if (searchAlgorithmSelect) {
    searchAlgorithmSelect.addEventListener("change", () => {
        clearSearchState();

        renderSearchArray(searchArray);

        updateSearchButtonLabel();
        updateSearchComplexity();

        searchStatus.textContent =
            `${getSearchAlgorithmName()} selected.`;
    });
}


// ============================================
// 32. INITIALISE SEARCH VISUALISER
// ============================================

if (searchArrayStage) {
    renderSearchArray(searchArray);
}

if (searchAlgorithmSelect) {
    updateSearchButtonLabel();
    updateSearchComplexity();
    updateSearchCounters();

    pauseSearchButton.disabled = true;
}
// ============================================
// 33. THEME SWITCHER
// ============================================

(() => {
    const themeToggle = document.getElementById("themeToggle");

    if (!themeToggle) return;

    const root = document.documentElement;
    const icon = themeToggle.querySelector(".theme-toggle-icon");
    const label = themeToggle.querySelector(".theme-toggle-label");

    // Apply selected theme
    function applyTheme(theme) {

        const isLight = theme === "light";

        root.dataset.theme = isLight ? "light" : "dark";

        themeToggle.setAttribute("aria-pressed", String(isLight));

        themeToggle.setAttribute(
            "aria-label",
            isLight ? "Switch to dark mode" : "Switch to light mode"
        );

        if (icon) {
            icon.textContent = isLight ? "☾" : "☼";
        }

        if (label) {
            label.textContent = isLight ? "Dark mode" : "Light mode";
        }
    }

    // Load previously saved theme
    const savedTheme = localStorage.getItem("algolab-theme");

    applyTheme(savedTheme === "light" ? "light" : "dark");

    // Switch theme on button click
    themeToggle.addEventListener("click", () => {

        const nextTheme =
            root.dataset.theme === "light" ? "dark" : "light";

        localStorage.setItem("algolab-theme", nextTheme);

        applyTheme(nextTheme);
    });

})();

// ============================================
// END OF ALGOLAB SCRIPT
// ============================================
