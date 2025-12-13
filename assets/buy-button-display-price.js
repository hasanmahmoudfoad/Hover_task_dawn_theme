 (function () {
      let sectionId = passed_section_id;

      function getTwpPricePreferredText() {
        let container = document.getElementById(`MainProduct-${passed_section_id}`) || document;
        let priceEl = container.querySelector('.twp-price') || container.querySelector(`#price-${passed_section_id}`);
        if (!priceEl) return '';

        // Prefer the `.price-item.price-item--regular` element (matches price.liquid regular price)
        let regularEl = priceEl.querySelector('.price-item.price-item--regular');
        if (regularEl && regularEl.innerText.trim()) return regularEl.innerText.trim();

        // Fallbacks: compare (old) price, then sale-style price
        let compareEl = priceEl.querySelector('.variant-item__old-price, .price-item--regular.variant-item__old-price, .price__sale s.price-item--regular, .price__regular s.variant-item__old-price');
        if (compareEl && compareEl.innerText.trim()) return compareEl.innerText.trim();

        let saleEl = priceEl.querySelector('.price__sale .price-item--sale, .price-item--sale, .price-item--last');
        if (saleEl && saleEl.innerText.trim()) return saleEl.innerText.trim();

        // fallback to raw text of the price container
        return priceEl.innerText.trim();
      }

      function updateSubmitButtonPrice() {
        try {
          let btn = document.getElementById(`ProductSubmitButton-${passed_section_id}`);
          if (!btn) return;

          let innerSpan = btn.querySelector('span');
          if (!innerSpan) return;

          let existing = innerSpan.querySelector('.product-form__submit-price');
          if (!existing) {
            existing = document.createElement('span');
            existing.className = 'product-form__submit-price';
            existing.style.marginLeft = '0.5rem';
            innerSpan.appendChild(existing);
          }

          // Prefer compare_at_price formatting from the price snippet (plain text)
          let text = getTwpPricePreferredText();
          // strip any leading pipe from the scraped text and prepend a single separator
          text = text.replace(/^\s*\|\s*/, '');
          let sep = '  |  ';
          existing.textContent = sep + text;
        } catch (e) {
          console.error(e);
        }
      }

      function safeSubscribe() {
        if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
          subscribe(PUB_SUB_EVENTS.variantChange, function (event) {
            if (!event || !event.data) return;
            if (String(event.data.sectionId) !== String(sectionId)) return;
            // DOM updates happen just after, so allow microtask
            setTimeout(updateSubmitButtonPrice, 0);
          });

          subscribe(PUB_SUB_EVENTS.quantityUpdate, function () {
            setTimeout(updateSubmitButtonPrice, 0);
          });
        } else {
          setTimeout(safeSubscribe, 50);
        }
      }

      // initial run
      setTimeout(updateSubmitButtonPrice, 0);
      safeSubscribe();
    })();