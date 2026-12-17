// ============================================
// ALGOLAB - ARRAY & BUBBLE SORT VISUALISER
// ============================================


// 1. HTML ELEMENTS

const arrayInput = document.getElementById("arrayInput");
const arraySize = document.getElementById("arraySize");
const arraySizeValue = document.getElementById("arraySizeValue");
const generateArrayButton = document.getElementById("generateArray");

const arrayStage = document.getElementById("arrayStage");
const arrayCount = document.getElementById("arrayCount");
const arrayMessage = document.getElementById("arrayMessage");

const startSortButton = document.getElementById("startSort");
const pauseSortButton = document.getElementById("pauseSort");
const resetSortButton = document.getElementById("resetSort");
const sortSpeed = document.getElementById("sortSpeed");
const sortStatus = document.getElementById("sortStatus");


// 2. VARIABLES

let currentArray = [];
let originalArray = [];

let sortingSteps = [];
let currentStep = 0;

let sortTimer = null;

let isSorting = false;
let isPaused = false;


// 3. RENDER ARRAY

function renderArray(values, comparing = [], sorted = []) {

    arrayStage.innerHTML = "";

    if (values.length === 0) {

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

        } else if (comparing.includes(index)) {

            bar.classList.add("is-comparing");

        }

        const label = document.createElement("span");

        label.className = "array-bar-index";
        label.textContent = index;

        item.append(bar, label);

        arrayStage.appendChild(item);

    });

    arrayCount.textContent = `${values.length} ELEMENTS`;

}


// 4. ENABLE / DISABLE INPUTS

function setInputState(disabled) {

    arrayInput.disabled = disabled;
    arraySize.disabled = disabled;
    generateArrayButton.disabled = disabled;

}


// 5. STOP ANIMATION

function stopAnimation() {

    if (sortTimer !== null) {

        clearTimeout(sortTimer);

    }

    sortTimer = null;

}


// 6. GENERATE RANDOM ARRAY

function generateRandomArray() {

    if (isSorting) return;

    const size = Number(arraySize.value);

    currentArray = Array.from(
        { length: size },
        () => Math.floor(Math.random() * 90) + 10
    );

    originalArray = [...currentArray];

    arrayInput.value = "";

    renderArray(currentArray);

    arrayMessage.textContent =
        "Random array generated successfully.";

    sortStatus.textContent = "Ready to sort.";

}


// 7. CUSTOM ARRAY INPUT

function useCustomArray() {

    if (isSorting) return;

    const raw = arrayInput.value.trim();

    if (!raw) {

        arrayMessage.textContent =
            "Enter numbers separated by commas.";

        return;
    }

    const parts = raw.split(",").map(value => value.trim());

    if (
        parts.length < 2 ||
        parts.length > 20 ||
        parts.some(value =>
            value === "" || !Number.isFinite(Number(value))
        )
    ) {

        arrayMessage.textContent =
            "Please enter 2–20 valid numbers.";

        return;
    }

    currentArray = parts.map(Number);

    originalArray = [...currentArray];

    renderArray(currentArray);

    arrayMessage.textContent =
        "Custom array loaded successfully.";

    sortStatus.textContent = "Ready to sort.";

}


// 8. CREATE BUBBLE SORT STEPS

function createBubbleSortSteps(values) {

    const arr = [...values];

    const steps = [];

    for (let i = 0; i < arr.length - 1; i++) {

        let swapped = false;

        for (let j = 0; j < arr.length - i - 1; j++) {

            // Comparison

            steps.push({

                array: [...arr],

                comparing: [j, j + 1],

                sorted: Array.from(
                    { length: i },
                    (_, k) => arr.length - 1 - k
                ),

                message: `Comparing ${arr[j]} and ${arr[j + 1]}`

            });


            // Swap

            if (arr[j] > arr[j + 1]) {

                [arr[j], arr[j + 1]] =
                    [arr[j + 1], arr[j]];

                swapped = true;

                steps.push({

                    array: [...arr],

                    comparing: [j, j + 1],

                    sorted: Array.from(
                        { length: i },
                        (_, k) => arr.length - 1 - k
                    ),

                    message: `Swapped ${arr[j + 1]} and ${arr[j]}`

                });

            }

        }

        if (!swapped) break;

    }

    // Final sorted array

    steps.push({

        array: [...arr],

        comparing: [],

        sorted: arr.map((_, index) => index),

        message: "Array sorted successfully!"

    });

    return steps;

}


// 9. PLAY SORTING ANIMATION

function playSort() {

    if (currentStep >= sortingSteps.length) {

        finishSort();

        return;
    }

    const step = sortingSteps[currentStep];

    renderArray(
        step.array,
        step.comparing,
        step.sorted
    );

    sortStatus.textContent = step.message;

    currentStep++;

    const speed = Number(sortSpeed.value);

    const delay = 1100 - speed * 180;

    sortTimer = setTimeout(playSort, delay);

}


// 10. START / RESUME BUBBLE SORT

function startBubbleSort() {

    if (isPaused) {

        isPaused = false;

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

    sortingSteps = createBubbleSortSteps(originalArray);

    currentStep = 0;

    isSorting = true;

    isPaused = false;

    setInputState(true);

    startSortButton.disabled = true;

    pauseSortButton.disabled = false;

    sortStatus.textContent = "Bubble Sort started.";

    playSort();

}


// 11. PAUSE SORTING

function pauseBubbleSort() {

    if (!isSorting || isPaused) return;

    stopAnimation();

    isPaused = true;

    startSortButton.disabled = false;

    startSortButton.textContent = "Resume Sorting";

    pauseSortButton.disabled = true;

    sortStatus.textContent = "Sorting paused.";

}


// 12. FINISH SORTING

function finishSort() {

    stopAnimation();

    isSorting = false;

    isPaused = false;

    setInputState(false);

    startSortButton.disabled = false;

    startSortButton.textContent = "Start Bubble Sort →";

    pauseSortButton.disabled = true;

    currentArray = [...sortingSteps[sortingSteps.length - 1].array];

    sortStatus.textContent = "Bubble Sort completed!";

}


// 13. RESET SORTING

function resetBubbleSort() {

    stopAnimation();

    isSorting = false;

    isPaused = false;

    currentStep = 0;

    setInputState(false);

    startSortButton.disabled = false;

    startSortButton.textContent = "Start Bubble Sort →";

    pauseSortButton.disabled = true;

    currentArray = [...originalArray];

    renderArray(currentArray);

    sortStatus.textContent =
        "Array reset. Ready to sort.";

}


// 14. BUTTON EVENT LISTENERS

generateArrayButton.addEventListener(
    "click",
    generateRandomArray
);

arraySize.addEventListener("input", () => {

    arraySizeValue.textContent = arraySize.value;

});

arrayInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        event.preventDefault();

        useCustomArray();

    }

});

arrayInput.addEventListener("change", useCustomArray);

startSortButton.addEventListener(
    "click",
    startBubbleSort
);

pauseSortButton.addEventListener(
    "click",
    pauseBubbleSort
);

resetSortButton.addEventListener(
    "click",
    resetBubbleSort
);


// 15. INITIAL ARRAY

currentArray = [12, 8, 23, 4, 16, 11, 19, 7];

originalArray = [...currentArray];

renderArray(currentArray);

pauseSortButton.disabled = true;
