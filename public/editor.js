document.addEventListener("DOMContentLoaded", () => {
    let blockCounter = 0;

    const editor = document.getElementById('editor');
    const levelIdInput = document.getElementById('level-id');

    function px(value) {
        return typeof value === 'number' ? `${value}px` : value;
    }

    function makeDraggable(el, container, onStop) {
        el.style.touchAction = 'none';
        el.addEventListener("pointerdown", (event) => {
            if (event.button != 0) return;
            event.preventDefault();
            const startX = event.clientX;
            const startY = event.clientY;
            const startLeft = el.offsetLeft;
            const startTop = el.offsetTop;

            const maxLeft = container.clientWidth - el.offsetWidth;
            const maxTop = container.clientHeight - el.offsetHeight;

            el.setPointerCapture(event.pointerId);
            el.addEventListener("pointermove", onMove);
            el.addEventListener("pointerup", onUp);
            el.addEventListener("pointercancel", onUp);
            function onMove(event) {
                const left = Math.min(Math.max(0, startLeft + event.clientX - startX), maxLeft);
                const top = Math.min(Math.max(0, startTop + event.clientY - startY), maxTop);
                el.style.left = `${left}px`;
                el.style.top = `${top}px`;
            }

            function onUp(event) {
                el.releasePointerCapture(event.pointerId);
                el.removeEventListener("pointermove", onMove);
                el.removeEventListener("pointerup", onUp);
                el.removeEventListener("pointercancel", onUp);
            }

        })
    }


    function createBlock(id, x, y) {
        const block = document.createElement('div');
        block.className = "block";
        block.id = id;
        block.style.top = px(x);
        block.style.left = px(y);
        editor.appendChild(block);
        return block;
    }

    // TODO: Add Columns
    // TODO: Ceilings (triangles)
    // TODO: Pigs (circle or something)
    // TODO: Explosives :) maybe :)
    // 

    document.getElementById("add-block").addEventListener("click", () => {
        const blockID = `block-${blockCounter++}`;
        const block = createBlock(blockID, "10px", "10px");
        makeDraggable(block, editor, (event) => { });

        block.addEventListener("click", (event) => {
            event.stopPropagation();
        });

        block.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm("Delete this block?")) {
                block.remove();
            }
        });
    });

    document.getElementById('save-level').addEventListener("click", async () => {
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a Level ID to save");
            return;
        }

        const levelData = Array.from(document.querySelectorAll(".block"), (b) => {
            const { width, height } = contentSize(b);
            return {
                id: b.id,
                x: b.offsetLeft,
                y: b.offsetTop,
                width,
                height,
                type: "block"
            };
        });

        if (levelData.length === 0) {
            alert("The level is empty. C'mon man...");
            return;
        }

        try {
            const res = await fetch('/level/' + encodeURIComponent(levelId), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(levelData)
            })

            const text = await res.text();
            if (!res.ok) {
                alert("Error saving level: " + text);
                return;
            }
            alert(text);
        } catch {
            alert("Error saving level: " + err.message);
        }

        // TODO: Return data from server, not just message.
        
    });

    function contentSize(el) {
        const cs = getComputedStyle(el);
        return {
            width: el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
            height: el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
        };
    }


});