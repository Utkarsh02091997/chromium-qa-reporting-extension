chrome.commands.onCommand.addListener((command) => {
    if (command === 'export-html') {
      chrome.runtime.sendMessage({ action: 'triggerExport' });
    }
  });

// document.getElementById('start-recording').onclick = () => {
// chrome.runtime.sendMessage({ action: 'start_recording' });
// };

// document.getElementById('stop-recording').onclick = () => {
// chrome.runtime.sendMessage({ action: 'stop_recording' });
// }; 
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'start_recording' || message.action === 'stop_recording') {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
          chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            files: ['recorder.js']
          }, () => {
            chrome.tabs.sendMessage(tabs[0].id, { action: message.action });
          });
        }
      });
    }
  
    if (message.action === 'download_video' && message.url) {
      chrome.downloads.download({
        url: message.url,
        filename: `qa_screen_recording_${Date.now()}.webm`
      });
    }
  });
  
  
// Register context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "qa_snip_report",
    title: "Snip & Report Issue",
    contexts: ["all"]
  });
});

// Listen to context menu clicks (this triggers the overlay)
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "qa_snip_report") {
    if (!tab || !tab.id) return;

    chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ["overlay.css"]
      });
      
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["html2canvas.min.js"]   // ✅ First inject html2canvas
      }, () => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["overlay.js"]         // ✅ Then inject overlay.js after html2canvas
        });
      });
      
  }
});

// Listen to messages from content script (this handles capture + save)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "capture_and_store") {
    chrome.tabs.captureVisibleTab({ format: "png" }, (dataUrl) => {
      const bug = {
        image: dataUrl,
        rect: msg.rect,
        url: msg.url,
        comment: msg.comment,
        timestamp: new Date().toISOString()
      };
      chrome.storage.local.get({ bugs: [] }, (data) => {
        data.bugs.push(bug);
        chrome.storage.local.set({ bugs: data.bugs });
      });
    });
  }
});

// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//     if (message.action === "store_bug") {
//       summarizeComment(message.comment).then(summary => {
//         const bug = {
//           image: message.image,
//           url: message.url,
//           comment: message.comment,
//           issueType: message.issueType,
//           severity: message.severity,
//           project: message.project,
//           timestamp: message.timestamp,
//           summary: summary || "No summary generated"
//         };
  
//         chrome.storage.local.get({ bugs: [] }, (data) => {
//           const bugs = [...data.bugs, bug];
//           chrome.storage.local.set({ bugs });
//         });
//       });
//     }
//   });

//working below 
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//     if (message.action === "store_bug") {
//       console.log('in background.js ---', message)
//       suggestResolution(message.comment, message.dom).then(resolution => {
//         const bug = {
//           image: message.image,
//           url: message.url,
//           comment: message.comment,
//           issueType: message.issueType,
//           severity: message.severity,
//           project: message.project,
//           timestamp: message.timestamp,
//           domInfo: message.dom,
//           resolution: resolution || "No suggestion generated"
//         };
  
//         chrome.storage.local.get({ bugs: [] }, (data) => {
//           const bugs = [...data.bugs, bug];
//           chrome.storage.local.set({ bugs });
//         });
//       });
//     }
//   });
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "store_bug") {
    console.log("[store_bug] Received message:", message);

    // Use message.dom instead of message.domInfo
    suggestResolution(message.comment, message.dom).then(resolution => {
      const bug = {
        image: message.image,
        url: message.url,
        comment: message.comment,
        issueType: message.issueType,
        severity: message.severity,
        project: message.project,
        timestamp: message.timestamp,
        dom: message.dom,  // ✅ Fix here
        resolution: resolution || "No suggestion generated"
      };

      chrome.storage.local.get({ bugs: [] }, (data) => {
        const bugs = [...data.bugs, bug];
        chrome.storage.local.set({ bugs }, () => {
          console.log("[store_bug] Bug saved:", bug);
        });
      });
    });
  }
});
  
  
  
async function summarizeComment(comment) {
  const openaiApiKey = "Open AI API KEY";
  if (!openaiApiKey) {
    console.error('OpenAI API key not set');
    return null;
  }
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: "system",
          content: "You are an assistant that summarizes QA bug descriptions into concise issue titles."
        },
        {
          role: "user",
          content: `Summarize this QA bug comment detail:\n\n${comment}`
        }
      ],
      temperature: 0,
      max_tokens: 2048
    })
  });

  const data = await response.json();
  if (data.choices && data.choices.length > 0) {
    return data.choices[0].message.content.trim();
  } else {
    console.error('OpenAI response error:', data);
    return null;
  }
}

// async function suggestResolution(comment, domInfo = null) {
//     const openaiApiKey = "Open AI API KEY";
  
//     if (!openaiApiKey) {
//       console.error('OpenAI API key not set');
//       return null;
//     }

//     console.log('domInfo --- ', domInfo)
  
//     const context = domInfo
//       ? `\n\nElement Details:\nTag: ${domInfo.tag}\nID: ${domInfo.id}\nClass: ${domInfo.class}\nText: ${domInfo.text}`
//       : '';
  
//     const response = await fetch('https://api.openai.com/v1/chat/completions', {
//       method: 'POST',
//       headers: {
//         'Authorization': `Bearer ${openaiApiKey}`,
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         model: 'gpt-4o',
//         messages: [
//           {
//             role: "system",
//             content: `You are a QA expert assistant. Given a UI bug comment (and optional element info), suggest a clear resolution for developers, including UI fixes, validations, accessibility, or functional suggestions.`
//           },
//           {
//             role: "user",
//             content: `Bug Report:\n${comment}${context}`
//           }
//         ],
//         temperature: 0.3,
//         max_tokens: 2048
//       })
//     });
  
//     const data = await response.json();
//     if (data.choices && data.choices.length > 0) {
//       return data.choices[0].message.content.trim();
//     } else {
//       console.error('OpenAI response error:', data);
//       return null;
//     }
//   }
  
async function suggestResolution(comment, domInfo = null) {
  const openaiApiKey = "Open AI API KEY";

  if (!openaiApiKey) {
    console.error('OpenAI API key not set');
    return null;
  }

  console.log('domInfo --- ', domInfo);
  console.log('[suggestResolution] Comment:', comment);
  console.log('[suggestResolution] DOM Info:', domInfo);


  const context = domInfo
    ? `\n\nElement Details:\nTag: ${domInfo.tag || "N/A"}\nID: ${domInfo.id || "N/A"}\nClass: ${domInfo.class || "N/A"}\nText: ${domInfo.text || "N/A"}\nXPath: ${domInfo.xpath || "N/A"}`
    : '';

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: "system",
            content: `You are a QA expert assistant. Given a UI bug comment (and optional element info), suggest a clear resolution for developers, including UI fixes, validations, accessibility, or functional suggestions.`
          },
          {
            role: "user",
            content: `Bug Report:\n${comment}${context}`
          }
        ],
        temperature: 0.3,
        max_tokens: 2048
      })
    });

    const data = await response.json();
    if (data.choices && data.choices.length > 0) {
      return data.choices[0].message.content.trim();
    } else {
      console.error('OpenAI response error:', data);
      return null;
    }
  } catch (e) {
    console.error('OpenAI API call failed:', e);
    return null;
  }
}



async function uploadToJiraIssue(bug, issueKey = "SCRUM-10") {
  const jiraEmail = "your-email@example.com";
  const jiraApiToken = "your-api-token";
  const auth = btoa(`${jiraEmail}:${jiraApiToken}`);

  const baseUrl = "https://aismartcode.atlassian.net";

  try {
    // Step 1: Add a comment with bug details
    const commentBody = {
      body: `🪲 *Bug Comment*: ${bug.comment}
🧠 *Resolution Suggestion*: ${bug.resolution || "No suggestion provided."}
🔎 *DOM Info*:
- Tag: ${bug.domInfo?.tag || "N/A"}
- ID: ${bug.domInfo?.id || "N/A"}
- Class: ${bug.domInfo?.class || "N/A"}
- Text: ${bug.domInfo?.text || "N/A"}
- XPath: ${bug.domInfo?.xpath || "N/A"}`
    };

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/comment`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(commentBody)
    });

    console.log("✔️ Comment added to issue");

    // Step 2: Upload screenshot
    const form = new FormData();
    const blob = await fetch(bug.image).then(res => res.blob());
    form.append("file", blob, `${Date.now()}_screenshot.png`);

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "X-Atlassian-Token": "no-check"
      },
      body: form
    });

    console.log("📎 Screenshot uploaded to Jira issue");

  } catch (error) {
    console.error("❌ Jira upload failed:", error);
  }
}


async function uploadMinimalToJira(bug, issueKey = "SCRUM-10") {
  const jiraEmail = "utksrivastava18@gmail.com";
  const jiraApiToken = "Jira api token";
  const auth = btoa(`${jiraEmail}:${jiraApiToken}`);

  const baseUrl = "https://aismartcode.atlassian.net";

  try {
    // Step 1: Add a minimal comment
    const commentBody = {
      body: `Please find the below attached documents.\n\nPage URL: ${bug.url}`
    };

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/comment`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(commentBody)
    });

    console.log("📝 Comment added to Jira issue");

    // Step 2: Upload screenshot
    const form = new FormData();
    const blob = await fetch(bug.image).then(res => res.blob());
    form.append("file", blob, `screenshot_${Date.now()}.png`);

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "X-Atlassian-Token": "no-check"
      },
      body: form
    });

    console.log("📎 Screenshot uploaded to Jira");

  } catch (error) {
    console.error("❌ Jira upload failed:", error);
  }
}


async function uploadMinimalToJiraWithHtml1(bug, htmlBlob, issueKey = "SCRUM-10") {
  const jiraEmail = "utksrivastava18@gmail.com";
  const jiraApiToken = "<JIra API Token>";
  const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
  const baseUrl = "https://aismartcode.atlassian.net";

  try {
    // Step 1: Add the comment
    const commentBody = {
      body: `Please find the below attached documents.`
    };

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/comment`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(commentBody)
    });

    console.log("📝 Comment added to Jira");

    // Step 2: Upload screenshot + HTML report
    const form = new FormData();

    const screenshotBlob = await fetch(bug.image).then(res => res.blob());
    form.append("file", screenshotBlob, `screenshot_${Date.now()}.png`);
    form.append("file", htmlBlob, `report_${Date.now()}.html`);

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "X-Atlassian-Token": "no-check"
      },
      body: form
    });

    console.log("📎 Screenshot + HTML report uploaded to Jira");

  } catch (error) {
    console.error("❌ Jira upload failed:", error);
  }
}
