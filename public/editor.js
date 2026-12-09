document.addEventListener("DOMContentLoaded", () => {
    const counters = {
        block: 0,
        column: 0,
        ceiling: 0,
        pig: 0,
        explosive: 0,
        catapult: 0
    };  

    // get editor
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
                el.style.left = px(left);
                el.style.top = px(top);
            }

            function onUp(event) {
                el.releasePointerCapture(event.pointerId);
                el.removeEventListener("pointermove", onMove);
                el.removeEventListener("pointerup", onUp);
                el.removeEventListener("pointercancel", onUp);
            }

        })
    }


    // create the DOM element
    function createElement(className, offsetX, offsetY, objectId) {
        const object = document.createElement("div");
        object.className = className;
        if(objectId){
            object.id = objectId;

            const index = Number(objectId.split("-").pop());
            counters[className] = Math.max(counters[className], index + 1);
        }
        else{
            object.id = `${className}-${counters[className]++}`;
        }
        object.style.left = offsetX;
        object.style.top = offsetY;

        editor.appendChild(object);

        return object;
    }


    // adding objects to the screen
    function createObject(className, offsetX, offsetY, objectId) {
        const object = createElement(className, offsetX, offsetY, objectId);

        makeDraggable(object, editor, (event) => { });

        object.addEventListener("click", (event) => {
            event.stopPropagation();
        });

        object.addEventListener("contextmenu", (event) => {
            event.preventDefault();

            if (confirm(`Delete this ${className}?`)) {
                object.remove();
            }
        });

        return object;
    }

    // register the buttons
    Object.keys(counters).forEach(type => {
        document.getElementById(`add-${type}`).addEventListener("click", () => {
            createObject(type, px(10), px(10));
        });
    });


    // Save
    document.getElementById('save-level').addEventListener("click", async () => {
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a Level ID to save");
            return;
        }

        const selector = Object.keys(counters).map(type => `.${type}`).join(", ");
        const levelData = Array.from(document.querySelectorAll(selector), (b) => {
            const { width, height } = contentSize(b);
            return {
                id: b.id,
                x: b.offsetLeft,
                y: b.offsetTop,
                width,
                height,
                type: b.className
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

            if (!res.ok) {
                alert("Error saving level: " + await res.text());
                return;
            }

            const result = await res.json();
            alert(result.message);
            document.getElementById("server-response").textContent = "Saved value: " + JSON.stringify(result.data, null, 2);

        } catch(err) {
            alert("Error saving level: " + err.message);
        }
   
    });

    // Load
    document.getElementById('load-level').addEventListener("click", async () => {
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a Level ID to load");
            return;
        }

        try {
            const res = await fetch('/level/' + encodeURIComponent(levelId));

            if (!res.ok) {
                alert("Error loading level: " + await res.text());
                return;
            }

            const result = await res.json();
            
            // console.log(result);
            
            // createObject(className, offsetX, offsetY, objectId)

            clearEditor();
            result.forEach(res => { 
                // console.log(res.type);
                // console.log(res.x);
                // console.log(res.y);
                // console.log(res.id);
                createObject(res.type, px(res.x), px(res.y), res.id);
            });

            Object.keys(counters).forEach(type => {
                console.log(counters[type]);
            });


        } catch(err) {
            alert("Error loading level: " + err.message);
        }
   
    });

    function contentSize(el) {
        const cs = getComputedStyle(el);
        return {
            width: el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
            height: el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
        };
    }

    function clearEditor() {
        editor.innerHTML = "";
        // reset counters
        Object.keys(counters).forEach(type => {
            counters[type] = 0;
        });
    }

});