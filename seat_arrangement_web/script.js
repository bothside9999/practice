document.addEventListener('DOMContentLoaded', () => {
    const arrangeBtn = document.getElementById('arrangeBtn');
    const studentTextArea = document.getElementById('studentNames');
    const colCountInput = document.getElementById('colCount');
    const seatGrid = document.getElementById('seatGrid');
    const screenArea = document.getElementById('screenArea');

    // Sample data for quick testing if empty
    const SAMPLE_NAMES = [
        "김철수", "이영희", "박민수", "최지우", "정다은",
        "강현우", "조예진", "윤서준", "임시우", "한소희",
        "오지호", "서민지"
    ];

    arrangeBtn.addEventListener('click', () => {
        let namesText = studentTextArea.value.trim();
        let names = [];

        if (!namesText) {
            // Use sample names if input is empty for demo purpose
            names = [...SAMPLE_NAMES];
            studentTextArea.value = names.join('\n');
        } else {
            // Split by newline and filter empty strings
            names = namesText.split('\n').map(n => n.trim()).filter(n => n);
        }

        if (names.length === 0) {
            alert('학생 이름을 입력해주세요!');
            return;
        }

        const colCount = parseInt(colCountInput.value);
        if (colCount < 1) {
            alert('가로 칸 수는 1 이상이어야 합니다.');
            return;
        }

        // Shuffle names
        const shuffledNames = shuffleArray([...names]);

        // Render
        renderSeats(shuffledNames, colCount);
    });

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function renderSeats(names, colCount) {
        // Show result area
        screenArea.classList.remove('hidden');

        // Clear previous grid
        seatGrid.innerHTML = '';

        // Set grid columns
        seatGrid.style.gridTemplateColumns = `repeat(${colCount}, 1fr)`;

        // Calculate total cells needed (rect grid)
        // Note: We might want the grid to perfectly fit or just flow.
        // Let's just create seats for each student.

        let delay = 0;

        names.forEach((name, index) => {
            const seat = document.createElement('div');
            seat.className = 'seat';
            seat.textContent = name;

            // Staggered animation
            seat.style.animationDelay = `${delay}ms`;
            seat.style.transitionDelay = `${delay}ms`;

            seatGrid.appendChild(seat);

            // Trigger animation after append
            setTimeout(() => {
                seat.classList.add('filled');
            }, 50);

            delay += 50; // 50ms interval
        });
    }
});
