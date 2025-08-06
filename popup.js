const reportsDiv = document.getElementById('reports');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'triggerExport') {
    document.getElementById('export-html')?.click();
  }
});


chrome.storage.local.get({ bugs: [] }, (data) => {
  data.bugs.forEach((bug, index) => {
    const div = document.createElement('div');
    div.className = 'report';
    div.innerHTML = `
      <strong>#${index + 1}</strong><br>
      <img src="${bug.image}" style="width:100%"><br>
      <strong>Comment:</strong> ${bug.comment}<br>
      <strong>URL:</strong> ${bug.url}<br>
      <strong>Time:</strong> ${bug.timestamp}<br>
      <button onclick="downloadImage('${bug.image}', 'bug_${index + 1}.png')">Download Screenshot</button>
      <hr>
    `;
    reportsDiv.appendChild(div);
  });
});

function downloadImage(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

document.getElementById('export').onclick = () => {
  chrome.storage.local.get({ bugs: [] }, (data) => {
    let csv = "Index,Comment,URL,Time,Base64Image\n";
    data.bugs.forEach((bug, i) => {
      csv += `${i + 1},"${bug.comment.replace(/"/g, '""')}","${bug.url}","${bug.timestamp}","${bug.image}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    chrome.downloads.download({
      url: url,
      filename: 'qa_bugs_with_images.csv'
    });
  });
};

document.getElementById('export-html').onclick = () => {
  chrome.storage.local.get({ bugs: [] }, (data) => {
    // let html = `
    //     <html>
    //       <head>
    //         <title>QA Bug Report</title>
    //         <style>
    //           body {
    //             font-family: Arial, sans-serif;
    //             background-color: #f9f9f9;
    //             color: #333;
    //             padding: 20px;
    //           }
    //           h1 {
    //             text-align: center;
    //             color: #2c3e50;
    //           }
    //           .bug-card {
    //             background: #fff;
    //             border-radius: 8px;
    //             box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    //             margin: 15px auto;
    //             padding: 15px;
    //             max-width: 800px;
    //             border-left: 5px solid #e74c3c;
    //           }
    //           .bug-card h3 {
    //             margin-top: 0;
    //             color: #e74c3c;
    //           }
    //           .bug-details p {
    //             margin: 5px 0;
    //             line-height: 1.4;
    //           }
    //           .bug-screenshot {
    //             margin-top: 10px;
    //             max-width: 100%;
    //             border: 1px solid #ddd;
    //             border-radius: 4px;
    //           }
    //           .learn-more-btn {
    //             margin-top: 10px;
    //             padding: 6px 12px;
    //             background-color: #3498db;
    //             color: white;
    //             border: none;
    //             border-radius: 4px;
    //             cursor: pointer;
    //           }
    //           .learn-more-btn:hover {
    //             background-color: #2980b9;
    //           }
    //           .dom-info {
    //             background-color: #f4f4f4;
    //             border-left: 3px solid #888;
    //             margin-top: 10px;
    //             padding: 10px;
    //             font-size: 14px;
    //           }
    //           .ai-fix {
    //             background-color: #eef9f1;
    //             padding: 10px;
    //             border-left: 4px solid #2ecc71;
    //             margin-top: 10px;
    //           }
    //           .ai-fix strong {
    //             color: #27ae60;
    //           }
    //           footer {
    //             text-align: center;
    //             margin-top: 30px;
    //             font-size: 12px;
    //             color: #888;
    //           }
    //         </style>
    //         <script>
    //           function toggleDomInfo(index) {
    //             const el = document.getElementById('dom-info-' + index);
    //             if (el) {
    //               el.style.display = el.style.display === 'none' ? 'block' : 'none';
    //             }
    //           }
    //         </script>
    //       </head>
    //       <body>
    //         <h1>QA Bug Report Summary</h1>
    //   `;

    // data.bugs.forEach((bug, i) => {
    //   html += `
    //       <div class="bug-card">
    //         <h3> Issue #${i + 1}</h3>
    //         <div class="bug-details">
    //           <p><strong>Issue Title:</strong> ${bug.project || 'N/A'}</p>
    //           <p><strong>Comment:</strong> ${bug.comment}</p>
    //           <p><strong>Issue Type:</strong> ${bug.issueType || 'N/A'}</p>
    //           <p><strong>Severity:</strong> ${bug.severity || 'N/A'}</p>
    //           <p><strong>URL:</strong> <a href="${bug.url}" target="_blank">${bug.url}</a></p>
    //           <p><strong>Time:</strong> ${new Date(bug.timestamp).toLocaleString()}</p>
  
    //           <img src="${bug.image}" class="bug-screenshot" alt="Screenshot for issue #${i + 1}" />
  
    //           <button onclick="toggleDomInfo(${i})" class="learn-more-btn">Learn More</button>
    //           <div id="dom-info-${i}" class="dom-info" style="display:none;">
    //             <p><strong>Element Info:</strong> ${bug.dom?.tag || ''}#${bug.dom?.id || ''}.${bug.dom?.class || ''}</p>
    //             <p><strong>Text:</strong> ${bug.dom?.text || ''}</p>
    //             <p><strong>XPath:</strong> ${bug.dom?.xpath || ''}</p>
    //             ${bug.resolution ? `
    //               <div class="ai-fix">
    //                 <strong>AI Suggested Fix:</strong>
    //                 <p style="margin: 5px 0 0 0;">${bug.resolution}</p>
    //               </div>` : ''}
    //           </div>
    //         </div>
    //       </div>
    //     `;
    // });

    // html += `
    //       <footer>Generated by QA Bug Snipping Tool</footer>
    //     </body>
    //   </html>
    //   `;

    generateHtmlReport(data.bugs)
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    chrome.downloads.download({
      url: url,
      filename: 'qa_bug_report.html'
    });
    fetch(url)
      .then(res => res.blob())
      .then(htmlBlob => {
        // Now upload to Jira
        // uploadMinimalToJiraWithHtml(data.bugs[0], htmlBlob);
      });
  });
};


document.getElementById('clear-all').onclick = () => {
  if (confirm("Are you sure you want to clear all reported bugs?")) {
    chrome.storage.local.set({ bugs: [] }, () => {
      location.reload();  // Refresh popup to update the list
    });
  }
};


//   let mediaRecorder;
//   let recordedChunks = [];

//   document.getElementById('start-recording').addEventListener('click', async () => {
//     const stream = await navigator.mediaDevices.getDisplayMedia({
//       video: { mediaSource: 'screen' },
//       audio: true // set to false if you don't want mic/audio
//     });

//     mediaRecorder = new MediaRecorder(stream);
//     recordedChunks = [];

//     mediaRecorder.ondataavailable = (e) => {
//       if (e.data.size > 0) recordedChunks.push(e.data);
//     };

//     mediaRecorder.onstop = () => {
//       const blob = new Blob(recordedChunks, { type: 'video/webm' });
//       const url = URL.createObjectURL(blob);
//       chrome.downloads.download({
//         url: url,
//         filename: `screen_recording_${Date.now()}.webm`
//       });
//     };

//     mediaRecorder.start();
//     document.getElementById('start-recording').disabled = true;
//     document.getElementById('stop-recording').disabled = false;
//   });

//   document.getElementById('stop-recording').addEventListener('click', () => {
//     mediaRecorder.stop();
//     document.getElementById('start-recording').disabled = false;
//     document.getElementById('stop-recording').disabled = true;
//   });

// from here latest

// let mediaRecorder;
// let recordedChunks = [];

// document.getElementById('start-recording').addEventListener('click', async () => {
//   console.log('[Popup] Start Recording clicked');

//   try {
//     const stream = await navigator.mediaDevices.getDisplayMedia({
//       video: true,
//       audio: true
//     });

//     recordedChunks = [];

//     mediaRecorder = new MediaRecorder(stream, {
//       mimeType: 'video/webm; codecs=vp9'
//     });

//     mediaRecorder.ondataavailable = (event) => {
//       if (event.data.size > 0) {
//         recordedChunks.push(event.data);
//         console.log('[Popup] Chunk collected:', event.data);
//       }
//     };

//     mediaRecorder.onstop = () => {
//       const blob = new Blob(recordedChunks, { type: 'video/webm' });
//       const url = URL.createObjectURL(blob);

//       // Trigger download
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = `qa_screen_recording_${Date.now()}.webm`;
//       a.click();

//       // Stop all tracks to release the screen share stream
//       stream.getTracks().forEach((track) => track.stop());
//       console.log('[Popup] Recording stopped and download triggered');
//     };

//     mediaRecorder.onerror = (e) => {
//       console.error('[Popup] MediaRecorder error:', e.error);
//     };

//     mediaRecorder.start();
//     console.log('[Popup] Recording started');
//   } catch (err) {
//     console.error('[Popup] Error accessing screen media:', err);
//     alert('Screen recording permission denied or failed');
//   }
// });

// document.getElementById('stop-recording').addEventListener('click', () => {
//   if (mediaRecorder && mediaRecorder.state !== 'inactive') {
//     mediaRecorder.stop();
//     console.log('[Popup] Stop Recording clicked');
//   } else {
//     console.warn('[Popup] MediaRecorder is not active');
//   }
// });

document.getElementById('start-recording').addEventListener('click', () => {
  chrome.windows.create({
    url: 'recorder.html',
    type: 'popup',
    width: 400,
    height: 300
  });
});


// async function uploadMinimalToJiraWithHtml(bug, htmlBlob, issueKey = "SCRUM-10") {
//   const jiraEmail = "utksrivastava18@gmail.com";
//   const jiraApiToken = "jira api token";
//   const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
//   const baseUrl = "https://aismartcode.atlassian.net";

//   try {
//     // Step 1: Add the comment
//     const commentBody = {
//       body: `Please find the below attached documents.`
//     };

//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/comment`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify(commentBody)
//     });

//     console.log("📝 Comment added to Jira");

//     // Step 2: Upload screenshot + HTML report
//     const form = new FormData();

//     const screenshotBlob = await fetch(bug.image).then(res => res.blob());
//     form.append("file", screenshotBlob, `screenshot_${Date.now()}.png`);
//     form.append("file", htmlBlob, `report_${Date.now()}.html`);

//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "X-Atlassian-Token": "no-check"
//       },
//       body: form
//     });

//     console.log("📎 Screenshot + HTML report uploaded to Jira");

//   } catch (error) {
//     console.error("❌ Jira upload failed:", error);
//   }
// }

// this is creation issue

// async function uploadMinimalToJiraWithHtml(bug, htmlBlob) {
//   const jiraEmail = "utksrivastava18@gmail.com";
//   const jiraApiToken = "jira api token";
//   const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
//   const baseUrl = "https://aismartcode.atlassian.net";

//   console.log("creting jira issue")
//   try {
//     // Step 1: Create a new Jira issue
//     const issuePayload = {
//       fields: {
//         project: { key: "SCRUM" },
//         summary: bug.project || "Bug Report with HTML",
//         description: bug.comment || "Please find the below attached HTML and screenshot.",
//         issuetype: { name: "Bug" }
//       }
//     };

//     const createIssueResponse = await fetch(`${baseUrl}/rest/api/3/issue`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify(issuePayload)
//     });

//     const createdIssue = await createIssueResponse.json();
//     const issueKey = createdIssue.key;
//     console.log(`✅ Issue created: ${issueKey}`);

//     // Step 2: Add comment
//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/comment`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ body: "Please find the below attached documents." })
//     });

//     // Step 3: Upload screenshot + HTML
//     const form = new FormData();
//     if (bug.image) {
//       const screenshotBlob = await fetch(bug.image).then(res => res.blob());
//       form.append("file", screenshotBlob, `screenshot_${Date.now()}.png`);
//     }
//     form.append("file", htmlBlob, `report_${Date.now()}.html`);

//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "X-Atlassian-Token": "no-check"
//       },
//       body: form
//     });

//     console.log("📎 Uploaded screenshot + HTML to Jira");

//   } catch (err) {
//     console.error("❌ Failed to upload HTML report:", err);
//   }
// }


function toADF(text) {
  return {
    type: "doc",
    version: 1,
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: text
          }
        ]
      }
    ]
  };
}

// async function uploadMinimalToJiraWithHtml(bug, htmlBlob) {
//   const jiraEmail = "utksrivastava18@gmail.com";
//   const jiraApiToken = "jira api token";
//   const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
//   const baseUrl = "https://aismartcode.atlassian.net";

//   console.log("Creating Jira issue...");
//   try {
//     // Step 1: Create a new Jira issue
    // const issuePayload = {
    //   fields: {
    //     project: { key: "SCRUM" },
    //     summary: bug.project || "Bug Report with HTML",
    //     description: toADF(bug.comment || "Please find the below attached HTML and screenshot."),
    //     issuetype: { name: "Bug" }
    //   }
    // };

//     const createIssueResponse = await fetch(`${baseUrl}/rest/api/3/issue`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify(issuePayload)
//     });

//     const createdIssue = await createIssueResponse.json();
//     const issueKey = createdIssue.key;
//     console.log(`✅ Issue created: ${issueKey}`);

//     // Step 2: Add comment
//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/comment`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ body: "Please find the below attached documents." })
//     });

//     // Step 3: Upload screenshot + HTML
//     const form = new FormData();
//     if (bug.image) {
//       const screenshotBlob = await fetch(bug.image).then(res => res.blob());
//       form.append("file", screenshotBlob, `screenshot_${Date.now()}.png`);
//     }
//     form.append("file", htmlBlob, `report_${Date.now()}.html`);

//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "X-Atlassian-Token": "no-check"
//       },
//       body: form
//     });

//     console.log("📎 Uploaded screenshot + HTML to Jira");

//   } catch (err) {
//     console.error("❌ Failed to upload HTML report:", err);
//   }
// }

document.getElementById('upload-to-jira-html').onclick = () => {
  const summary = document.getElementById('jira-summary').value.trim();
  const description = document.getElementById('jira-description').value.trim();

  if (!summary || !description) {
    alert("Please enter both Issue Title and Description.");
    return;
  }

  chrome.storage.local.get({ bugs: [] }, (data) => {
    let html = generateHtmlReport(data.bugs);

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    fetch(url)
      .then(res => res.blob())
      .then(htmlBlob => {
        uploadMinimalToJiraWithHtml(summary, description, htmlBlob);
      });
  });
};


function generateHtmlReport(bugs) {
  let html = `
        <html>
          <head>
            <title>QA Bug Report</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                background-color: #f9f9f9;
                color: #333;
                padding: 20px;
              }
              h1 {
                text-align: center;
                color: #2c3e50;
              }
              .bug-card {
                background: #fff;
                border-radius: 8px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.1);
                margin: 15px auto;
                padding: 15px;
                max-width: 800px;
                border-left: 5px solid #e74c3c;
              }
              .bug-card h3 {
                margin-top: 0;
                color: #e74c3c;
              }
              .bug-details p {
                margin: 5px 0;
                line-height: 1.4;
              }
              .bug-screenshot {
                margin-top: 10px;
                max-width: 100%;
                border: 1px solid #ddd;
                border-radius: 4px;
              }
              .learn-more-btn {
                margin-top: 10px;
                padding: 6px 12px;
                background-color: #3498db;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
              }
              .learn-more-btn:hover {
                background-color: #2980b9;
              }
              .dom-info {
                background-color: #f4f4f4;
                border-left: 3px solid #888;
                margin-top: 10px;
                padding: 10px;
                font-size: 14px;
              }
              .ai-fix {
                background-color: #eef9f1;
                padding: 10px;
                border-left: 4px solid #2ecc71;
                margin-top: 10px;
              }
              .ai-fix strong {
                color: #27ae60;
              }
              footer {
                text-align: center;
                margin-top: 30px;
                font-size: 12px;
                color: #888;
              }
            </style>
            <script>
              function toggleDomInfo(index) {
                const el = document.getElementById('dom-info-' + index);
                if (el) {
                  el.style.display = el.style.display === 'none' ? 'block' : 'none';
                }
              }
            </script>
          </head>
          <body>
            <h1>QA Bug Report Summary</h1>
      `;

    bugs.forEach((bug, i) => {
      html += `
          <div class="bug-card">
            <h3> Issue #${i + 1}</h3>
            <div class="bug-details">
              <p><strong>Issue Title:</strong> ${bug.project || 'N/A'}</p>
              <p><strong>Comment:</strong> ${bug.comment}</p>
              <p><strong>Issue Type:</strong> ${bug.issueType || 'N/A'}</p>
              <p><strong>Severity:</strong> ${bug.severity || 'N/A'}</p>
              <p><strong>URL:</strong> <a href="${bug.url}" target="_blank">${bug.url}</a></p>
              <p><strong>Time:</strong> ${new Date(bug.timestamp).toLocaleString()}</p>
  
              <img src="${bug.image}" class="bug-screenshot" alt="Screenshot for issue #${i + 1}" />
  
              <button onclick="toggleDomInfo(${i})" class="learn-more-btn">Learn More</button>
              <div id="dom-info-${i}" class="dom-info" style="display:none;">
                <p><strong>Element Info:</strong> ${bug.dom?.tag || ''}#${bug.dom?.id || ''}.${bug.dom?.class || ''}</p>
                <p><strong>Text:</strong> ${bug.dom?.text || ''}</p>
                <p><strong>XPath:</strong> ${bug.dom?.xpath || ''}</p>
                ${bug.resolution ? `
                  <div class="ai-fix">
                    <strong>AI Suggested Fix:</strong>
                    <p style="margin: 5px 0 0 0;">${bug.resolution}</p>
                  </div>` : ''}
              </div>
            </div>
          </div>
        `;
    });

    html += `
          <footer>Generated by QA Bug Snipping Tool</footer>
        </body>
      </html>
      `;

  return html;
}


async function uploadMinimalToJiraWithHtml(summary, description, htmlBlob) {
  const jiraEmail = "utksrivastava18@gmail.com";
  const jiraApiToken = "jira api token";
  const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
  const baseUrl = "https://aismartcode.atlassian.net";

  try {
    const issuePayload = {
      fields: {
        project: { key: "SCRUM" },
        summary: summary || "Bug Report with HTML",
        description: toADF(description || "Please find the below attached HTML and screenshot."),
        issuetype: { name: "Bug" }
      }
    };

    const createIssueResponse = await fetch(`${baseUrl}/rest/api/3/issue`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(issuePayload)
    });

    const createdIssue = await createIssueResponse.json();
    const issueKey = createdIssue.key;
    console.log(`✅ Issue created: ${issueKey}`);

    const form = new FormData();
    form.append("file", htmlBlob, `report_${Date.now()}.html`);

    await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "X-Atlassian-Token": "no-check"
      },
      body: form
    });

    console.log("📎 Uploaded HTML report to Jira");

  } catch (err) {
    console.error("❌ Failed to upload to Jira:", err);
  }
}

document.getElementById("toggle-jira-btn").addEventListener("click", () => {
  const form = document.getElementById("jira-form");
  form.style.display = form.style.display === "none" ? "block" : "none";
});
