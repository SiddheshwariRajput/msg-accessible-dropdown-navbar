/* Accessible multi-level menu: roving tabindex, pointer hover delay and responsive disclosure. */
(() => {
  "use strict";
  const nav = document.querySelector(".primary-navigation");
  const menubar = nav.querySelector('[role="menubar"]');
  const mobileToggle = document.querySelector(".mobile-toggle");
  const allMenuItems = [...nav.querySelectorAll('[role="menuitem"]')];
  const closeTimers = new WeakMap();
  const HOVER_CLOSE_DELAY = 150;
  const mobileQuery = window.matchMedia("(max-width: 899px)");

  const directItems = (container) =>
    [...container.querySelectorAll(':scope > li > [role="menuitem"]')];

  function setRoving(container, item) {
    directItems(container).forEach(el => el.tabIndex = el === item ? 0 : -1);
  }

  function menuFor(item) {
    const li = item.closest("li");
    return li?.querySelector(":scope > [role='menu']");
  }

  function openerFor(menu) {
    return menu?.parentElement?.querySelector(":scope > [role='menuitem']");
  }

  function cancelClose(li) {
    const timer = closeTimers.get(li);
    if (timer) window.clearTimeout(timer);
    closeTimers.delete(li);
  }

  function closeBranch(li, restoreFocus = false) {
    cancelClose(li);
    const trigger = li.querySelector(":scope > [aria-haspopup='true']");
    const menu = menuFor(trigger);
    if (!trigger || !menu) return;
    menu.querySelectorAll("li").forEach(child => {
      cancelClose(child);
      const nestedTrigger = child.querySelector(":scope > [aria-haspopup='true']");
      const nestedMenu = nestedTrigger && menuFor(nestedTrigger);
      if (nestedMenu) nestedMenu.classList.remove("is-open");
      if (nestedTrigger) nestedTrigger.setAttribute("aria-expanded", "false");
    });
    menu.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) trigger.focus();
  }

  function closeAll(except = null) {
    nav.querySelectorAll(":scope [role='menu'] li").forEach(li => {
      if (except && (li === except || li.contains(except))) return;
      const trigger = li.querySelector(":scope > [aria-haspopup='true']");
      if (trigger && trigger.getAttribute("aria-expanded") === "true") closeBranch(li);
    });
    // Top-level menus are children of menubar items, so include them too.
    menubar.querySelectorAll(":scope > li").forEach(li => {
      if (except && (li === except || li.contains(except))) return;
      const trigger = li.querySelector(":scope > [aria-haspopup='true']");
      if (trigger && trigger.getAttribute("aria-expanded") === "true") closeBranch(li);
    });
  }

  function positionSubmenu(menu) {
    if (mobileQuery.matches) {
      menu.classList.remove("opens-left");
      return;
    }
    menu.classList.remove("opens-left");
    const rect = menu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) menu.classList.add("opens-left");
  }

  function openBranch(trigger, focusFirst = false) {
    const menu = menuFor(trigger);
    if (!menu) return;
    const li = trigger.closest("li");
    cancelClose(li);
    // Close sibling branches in the same menu level.
    const parentMenu = trigger.closest('[role="menu"], [role="menubar"]');
    directItems(parentMenu).forEach(sibling => {
      if (sibling !== trigger && sibling.hasAttribute("aria-haspopup")) closeBranch(sibling.closest("li"));
    });
    closeAll(li);
    menu.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    positionSubmenu(menu);
    const items = directItems(menu);
    if (items.length) {
      setRoving(menu, items[0]);
      if (focusFirst) items[0].focus();
    }
  }

  function scheduleClose(li) {
    cancelClose(li);
    const timer = window.setTimeout(() => closeBranch(li), HOVER_CLOSE_DELAY);
    closeTimers.set(li, timer);
  }

  function moveFocus(container, current, delta) {
    const items = directItems(container);
    if (!items.length) return;
    let index = items.indexOf(current);
    index = (index + delta + items.length) % items.length;
    setRoving(container, items[index]);
    items[index].focus();
  }

  function activate(item) {
    if (item.hasAttribute("aria-haspopup")) {
      const isOpen = item.getAttribute("aria-expanded") === "true";
      if (isOpen) closeBranch(item.closest("li"));
      else openBranch(item, true);
    } else {
      // Demo leaf actions: announce selection without navigating away.
      const label = item.textContent.trim();
      item.blur();
      let status = document.getElementById("menu-status");
      if (!status) {
        status = document.createElement("p");
        status.id = "menu-status";
        status.className = "sr-only";
        status.setAttribute("role", "status");
        document.body.append(status);
      }
      status.textContent = `${label} selected. Replace this demo action with your destination or handler.`;
      if (mobileQuery.matches) closeMobileNav();
    }
  }

  function closeMobileNav() {
    nav.classList.remove("mobile-open");
    mobileToggle.setAttribute("aria-expanded", "false");
    mobileToggle.focus();
  }

  function handleKeydown(event) {
    const item = event.target.closest('[role="menuitem"]');
    if (!item) return;
    const container = item.closest('[role="menu"], [role="menubar"]');
    const isTop = container === menubar;
    const expanded = item.getAttribute("aria-expanded") === "true";
    const childMenu = menuFor(item);
    const rtl = getComputedStyle(nav).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";

    switch (event.key) {
      case "ArrowRight":
      case "ArrowLeft":
        event.preventDefault();
        if (isTop) {
          moveFocus(menubar, item, event.key === forward ? 1 : -1);
        } else if (event.key === forward && item.hasAttribute("aria-haspopup")) {
          openBranch(item, true);
        } else if (event.key === backward) {
          const parentMenu = item.closest('[role="menu"]');
          const parentTrigger = openerFor(parentMenu);
          if (parentTrigger) { closeBranch(parentTrigger.closest("li")); parentTrigger.focus(); }
        }
        break;
      case "ArrowDown":
        event.preventDefault();
        if (isTop && item.hasAttribute("aria-haspopup")) openBranch(item, true);
        else moveFocus(container, item, 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (isTop) moveFocus(menubar, item, -1);
        else moveFocus(container, item, -1);
        break;
      case "Home":
        event.preventDefault();
        setRoving(container, directItems(container)[0]);
        directItems(container)[0]?.focus();
        break;
      case "End": {
        event.preventDefault();
        const items = directItems(container);
        setRoving(container, items[items.length - 1]);
        items[items.length - 1]?.focus();
        break;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        activate(item);
        break;
      case "Escape": {
        event.preventDefault();
        if (isTop) {
          closeAll();
          item.focus();
        } else {
          const parentMenu = item.closest('[role="menu"]');
          const parentTrigger = openerFor(parentMenu);
          if (parentTrigger) {
            closeBranch(parentTrigger.closest("li"));
            parentTrigger.focus();
          }
        }
        break;
      }
      case "Tab":
        closeAll();
        break;
    }
  }

  nav.addEventListener("keydown", handleKeydown);

  allMenuItems.forEach(item => {
    item.addEventListener("focus", () => {
      const container = item.closest('[role="menu"], [role="menubar"]');
      setRoving(container, item);
    });
    item.addEventListener("click", () => activate(item));
    item.addEventListener("pointerenter", () => {
      if (eventPointerIsTouch()) return;
      const li = item.closest("li");
      cancelClose(li);
      if (item.hasAttribute("aria-haspopup")) openBranch(item, false);
    });
    item.addEventListener("pointerleave", () => {
      if (eventPointerIsTouch()) return;
      const li = item.closest("li");
      if (item.hasAttribute("aria-haspopup")) scheduleClose(li);
    });
  });

  function eventPointerIsTouch() {
    return window.matchMedia("(pointer: coarse)").matches;
  }

  nav.querySelectorAll(".submenu").forEach(menu => {
    menu.addEventListener("pointerenter", () => cancelClose(menu.parentElement));
    menu.addEventListener("pointerleave", () => {
      if (eventPointerIsTouch()) return;
      const li = menu.parentElement;
      const trigger = li.querySelector(":scope > [aria-haspopup='true']");
      if (trigger) scheduleClose(li);
    });
  });

  mobileToggle.addEventListener("click", () => {
    const open = mobileToggle.getAttribute("aria-expanded") !== "true";
    mobileToggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("mobile-open", open);
    if (open) {
      const first = directItems(menubar)[0];
      if (first) { setRoving(menubar, first); first.focus(); }
    } else closeAll();
  });

  // On crossing the breakpoint, normalize expanded state and avoid stale desktop flyouts.
  mobileQuery.addEventListener("change", () => {
    closeAll();
    nav.classList.remove("mobile-open");
    mobileToggle.setAttribute("aria-expanded", "false");
  });

  // Escape from the mobile disclosure button closes the panel naturally.
  mobileToggle.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("mobile-open")) closeMobileNav();
  });

  // Keep a single tab stop in the top menubar at startup.
  const topItems = directItems(menubar);
  if (topItems.length) setRoving(menubar, topItems[0]);
})();
