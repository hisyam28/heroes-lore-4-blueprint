(() => {
  const pickers = new WeakMap();

  function mount(menu) {
    const label = menu.labels[0];
    const trigger = document.createElement("button");
    const popup = document.createElement("div");
    trigger.id = `${menu.id}-trigger`;
    trigger.type = "button";
    trigger.className = "area-picker-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", `${menu.id}-options`);
    trigger.setAttribute("popovertarget", `${menu.id}-options`);
    popup.id = `${menu.id}-options`;
    popup.className = "area-picker-options";
    popup.setAttribute("popover", "auto");
    popup.setAttribute("role", "listbox");
    label.id ||= `${menu.id}-label`;
    label.htmlFor = trigger.id;
    popup.setAttribute("aria-labelledby", label.id);
    menu.after(trigger);
    menu.hidden = true;
    (menu.closest("dialog") || document.body).append(popup);

    const rows = new Map();
    function paint() {
      trigger.textContent = menu.selectedOptions[0]?.textContent || "";
      trigger.toggleAttribute("data-customized", menu.hasAttribute("data-customized"));
      trigger.toggleAttribute("data-final", menu.hasAttribute("data-final"));
      trigger.disabled = menu.disabled || !menu.options.length;
      for (const option of menu.options) {
        const row = rows.get(option.value);
        if (!row) continue;
        row.textContent = option.textContent;
        row.setAttribute("aria-selected", String(option.selected));
        row.toggleAttribute("data-customized", option.hasAttribute("data-customized"));
        row.toggleAttribute("data-final", option.hasAttribute("data-final"));
      }
    }

    function open() {
      rows.clear();
      popup.replaceChildren(...[...menu.children].map(source => {
        const group = document.createElement("div");
        const heading = document.createElement("div");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", source.label);
        heading.className = "area-picker-group";
        heading.textContent = source.label;
        heading.setAttribute("aria-hidden", "true");
        group.append(heading);
        for (const option of source.children) {
          const row = document.createElement("button");
          row.type = "button";
          row.tabIndex = -1;
          row.dataset.area = option.value;
          row.setAttribute("role", "option");
          group.append(row);
          rows.set(option.value, row);
        }
        return group;
      }));
      paint();

      const box = trigger.getBoundingClientRect();
      const below = innerHeight - box.bottom - 8;
      const above = box.top - 8;
      const openAbove = below < 210 && above > below;
      popup.style.left = `${box.left}px`;
      popup.style.width = `${box.width}px`;
      popup.style.top = openAbove ? "auto" : `${box.bottom + 4}px`;
      popup.style.bottom = openAbove ? `${innerHeight - box.top + 4}px` : "auto";
      popup.style.maxHeight = `min(29rem, ${openAbove ? above : below}px)`;
      popup.showPopover({source:trigger});

      const selected = rows.get(menu.value);
      if (selected) {
        selected.focus({preventScroll:true});
        popup.scrollTop += selected.getBoundingClientRect().top - popup.getBoundingClientRect().top
          - popup.clientTop - selected.parentElement.firstElementChild.offsetHeight;
      }
    }

    trigger.addEventListener("click", event => {
      event.preventDefault();
      if (popup.matches(":popover-open")) popup.hidePopover();
      else open();
    });
    trigger.addEventListener("keydown", event => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      open();
    });
    popup.addEventListener("toggle", event => trigger.setAttribute("aria-expanded", String(event.newState === "open")));
    popup.addEventListener("click", event => {
      const row = event.target.closest("[data-area]");
      if (!row) return;
      popup.hidePopover();
      trigger.focus({preventScroll:true});
      if (menu.value === row.dataset.area) return;
      menu.value = row.dataset.area;
      paint();
      menu.dispatchEvent(new Event("change", {bubbles:true}));
    });
    popup.addEventListener("keydown", event => {
      if (event.key === "Escape" || event.key === "Tab") {
        popup.hidePopover();
        trigger.focus({preventScroll:true});
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }
      const options = [...rows.values()];
      const index = options.indexOf(event.target);
      const next = {ArrowUp:Math.max(0, index - 1), ArrowDown:Math.min(options.length - 1, index + 1),
        Home:0, End:options.length - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      options[next]?.focus();
    });
    menu.addEventListener("change", paint);
    return paint;
  }

  window.syncBlueprintAreaPicker = menu => {
    if (typeof HTMLElement.prototype.showPopover !== "function") return;
    if (!pickers.has(menu)) pickers.set(menu, mount(menu));
    pickers.get(menu)();
  };
})();
