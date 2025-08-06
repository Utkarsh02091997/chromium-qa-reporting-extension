function generateXPath(el) {
    if (el.id) return `//*[@id="${el.id}"]`;
    const path = [];
    while (el && el.nodeType === Node.ELEMENT_NODE) {
      let index = 1;
      let sibling = el.previousSibling;
      while (sibling) {
        if (sibling.nodeType === Node.ELEMENT_NODE && sibling.nodeName === el.nodeName) index++;
        sibling = sibling.previousSibling;
      }
      path.unshift(`${el.nodeName.toLowerCase()}[${index}]`);
      el = el.parentNode;
    }
    return '/' + path.join('/');
}

(function () {
    if (window.qaSnipOverlay) return;
    window.qaSnipOverlay = true;
  
    const overlay = document.createElement('div');
    overlay.id = 'qa-overlay';
    document.body.appendChild(overlay);
  
    const selection = document.createElement('div');
    selection.id = 'qa-selection';
    overlay.appendChild(selection);
  
    selection.style.position = 'absolute';
    selection.style.border = '2px dashed red';
    selection.style.backgroundColor = 'rgba(255,255,255,0.3)';
    selection.style.display = 'none';
    selection.style.zIndex = '1000000';
  
    let startX, startY, endX, endY;
  
    overlay.onmousedown = function (e) {
      startX = e.pageX;
      startY = e.pageY;
      selection.style.left = startX + 'px';
      selection.style.top = startY + 'px';
      selection.style.width = '0px';
      selection.style.height = '0px';
      selection.style.display = 'block';
  
      overlay.onmousemove = function (ev) {
        endX = ev.pageX;
        endY = ev.pageY;
        selection.style.left = Math.min(startX, endX) + 'px';
        selection.style.top = Math.min(startY, endY) + 'px';
        selection.style.width = Math.abs(endX - startX) + 'px';
        selection.style.height = Math.abs(endY - startY) + 'px';
      };
    };
  
    overlay.onmouseup = function () {
      overlay.onmousemove = null;
  
      const rect = selection.getBoundingClientRect();

      // Get all elements under the mouse selection area
      const elementsInSelection = Array.from(document.querySelectorAll('*')).filter(el => {
        const elRect = el.getBoundingClientRect();
        return (
        elRect.width > 0 &&
        elRect.height > 0 &&
        elRect.left < rect.right &&
        elRect.right > rect.left &&
        elRect.top < rect.bottom &&
        elRect.bottom > rect.top
        );
      });
    
      // Optional: choose the smallest (most nested) one
      let targetEl = elementsInSelection.reverse().find(el => el !== selection && el !== overlay);
    
      // Extract inspect-style info
      let domInfo = {};
      if (targetEl) {
        domInfo = {
        tag: targetEl.tagName.toLowerCase(),
        id: targetEl.id || null,
        class: targetEl.className || null,
        text: targetEl.innerText?.trim().slice(0, 200) || null,
        xpath: generateXPath(targetEl)
        };
      }
  
  
      const modalBg = document.createElement('div');
      modalBg.style.position = 'fixed';
      modalBg.style.top = '0';
      modalBg.style.left = '0';
      modalBg.style.width = '100vw';
      modalBg.style.height = '100vh';
      modalBg.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
      modalBg.style.zIndex = '1000001';
      modalBg.style.display = 'flex';
      modalBg.style.alignItems = 'center';
      modalBg.style.justifyContent = 'center';
  
      const modalBox = document.createElement('div');
      modalBox.style.backgroundColor = '#fff';
      modalBox.style.padding = '20px';
      modalBox.style.borderRadius = '10px';
      modalBox.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
      modalBox.style.width = '400px';
      modalBox.style.maxHeight = '90vh';
      modalBox.style.overflowY = 'auto';
      modalBox.style.fontFamily = 'Segoe UI, sans-serif';
      modalBox.style.color = '#333';
      modalBox.innerHTML = `
        <h2 style="margin-top: 0; font-size: 20px;">🪲 Report Bug</h2>
        <label style="font-weight: bold;">Issue Title:<br>
          <input id="qa-project" type="text" placeholder="e.g. Checkout Page" style="width:100%; padding:6px; margin-top:4px; margin-bottom:12px; border:1px solid #ccc; border-radius:4px;">
        </label>
        <label style="font-weight: bold;">Issue Type:<br>
          <select id="qa-issue" style="width:100%; padding:6px; border:1px solid #ccc; border-radius:4px; margin-top:4px; margin-bottom:12px;">
            <option value="Bug">1 - Bug</option>
            <option value="Issue">2 - Issue</option>
            <option value="Suggestion">3 - Suggestion</option>
          </select>
        </label>
        <label style="font-weight: bold;">Severity:<br>
          <select id="qa-severity" style="width:100%; padding:6px; border:1px solid #ccc; border-radius:4px; margin-top:4px; margin-bottom:16px;">
            <option value="Minor">Minor</option>
            <option value="Major">Major</option>
            <option value="Critical">Critical
            </option>
          </select>
        </label>
        <label style="font-weight: bold;">Comment:<br>
          <textarea id="qa-comment" rows="4" style="width:100%; resize: none; overflow-y: auto; padding:6px; border:1px solid #ccc; border-radius:4px; margin-top:4px; margin-bottom:12px;"></textarea>
        </label>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button id="qa-cancel" style="background-color: #bbb; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Cancel</button>
          <button id="qa-save" style="background-color: #28a745; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Save</button>
        </div>
      `;
  
      modalBg.appendChild(modalBox);
      document.body.appendChild(modalBg);

    document.getElementById('qa-save').onclick = () => {
        const comment = document.getElementById('qa-comment').value.trim();
        const issueType = document.getElementById('qa-issue').value;
        const severity = document.getElementById('qa-severity').value;
        const project = document.getElementById('qa-project').value.trim();
      
        if (!comment || !project) {
          alert("Please fill both comment and Issue Title fields.");
          return;
        }
      
        // Step 1: Hide modal before screenshot
        modalBg.style.display = 'none';
      
        // Step 2: Wait one animation frame before taking screenshot
        requestAnimationFrame(() => {
          html2canvas(document.body, {
            useCORS: true,
            allowTaint: true,
            logging: true
          }).then(canvas => {
            const scale = window.devicePixelRatio;
            const croppedCanvas = document.createElement('canvas');
            croppedCanvas.width = rect.width * scale;
            croppedCanvas.height = rect.height * scale;
            const ctx = croppedCanvas.getContext('2d');
      
            ctx.drawImage(
              canvas,
              rect.x * scale,
              rect.y * scale,
              rect.width * scale,
              rect.height * scale,
              0,
              0,
              rect.width * scale,
              rect.height * scale
            );
      
            const croppedDataUrl = croppedCanvas.toDataURL('image/png');
      
            // chrome.runtime.sendMessage({
            //   action: "store_bug",
            //   image: croppedDataUrl,
            //   url: window.location.href,
            //   comment,
            //   issueType,
            //   severity,
            //   project,
            //   domInfo,
            //   timestamp: new Date().toISOString()
            // });
            chrome.runtime.sendMessage({
              action: "store_bug",
              comment: comment,
              image: croppedDataUrl,
              url: window.location.href,
              timestamp: new Date().toISOString(),
              dom: domInfo,  // ✅ Must be present here
              issueType: issueType,
              severity: severity,
              project: project
            });
            
      
            console.log("Target Element DOM Info:", domInfo);
            // Final Cleanup
            document.body.removeChild(modalBg);
            overlay.remove();
            window.qaSnipOverlay = false;
          });
        });
      };
      
  
      document.getElementById('qa-cancel').onclick = () => {
        document.body.removeChild(modalBg);
        overlay.remove();
        window.qaSnipOverlay = false;
      };
    };
  })();
  