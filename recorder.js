let mediaRecorder;
let recordedChunks = [];

document.getElementById('start-recording').addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true
    });

    recordedChunks = [];

    mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm; codecs=vp9'
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `qa_screen_recording_${Date.now()}.webm`;
      a.click();

      uploadVideoToJira(blob, "qa_screen_recording.webm", "SCRUM-10");

      stream.getTracks().forEach((track) => track.stop());
    };

    mediaRecorder.start();
    document.getElementById('start-recording').disabled = true;
    document.getElementById('stop-recording').disabled = false;
  } catch (err) {
    console.error('Error accessing screen media:', err);
    alert('Screen recording permission denied or failed');
  }
});

document.getElementById('stop-recording').addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    document.getElementById('stop-recording').disabled = true;
    document.getElementById('start-recording').disabled = false;
  }
});


async function uploadVideoToJira(videoBlob, filename, issueKey) {
  const jiraDomain = 'https://aismartcode.atlassian.net';
  const jiraEmail = "utksrivastava18@gmail.com";
  const jiraApiToken = "<jira api token>";
  const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
  const jiraAuth = `Basic ${auth}`

  const formData = new FormData();
  formData.append("file", videoBlob, filename);

  try {
    const response = await fetch(`${jiraDomain}/rest/api/3/issue/${issueKey}/attachments`, {
      method: 'POST',
      headers: {
        'Authorization': jiraAuth,
        'X-Atlassian-Token': 'no-check'
      },
      body: formData
    });

    if (response.ok) {
      console.log("Recording uploaded to Jira successfully");
    } else {
      const err = await response.text();
      console.error("Failed to upload recording:", err);
      alert("Failed to upload recording to Jira.");
    }
  } catch (error) {
    console.error("Upload error:", error);
    alert("Error uploading video recording.");
  }
}

// function toADF(text) {
//   return {
//     type: "doc",
//     version: 1,
//     content: [
//       {
//         type: "paragraph",
//         content: [
//           {
//             type: "text",
//             text: text
//           }
//         ]
//       }
//     ]
//   };
// }

// async function uploadVideoToJira(recordingBlob) {
//   const jiraEmail = "utksrivastava18@gmail.com";
//   const jiraApiToken = "jira api token";
//   const auth = btoa(`${jiraEmail}:${jiraApiToken}`);
//   const baseUrl = "https://aismartcode.atlassian.net";

//   try {
//     // Step 1: Create new issue
//     const issuePayload = {
//       fields: {
//         project: { key: "SCRUM" },
//         summary: "Bug Recording",
//         description: toADF("Please find the attached screen recording."),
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

//     // Step 3: Upload recording
//     const form = new FormData();
//     form.append("file", recordingBlob, `recording_${Date.now()}.webm`);

//     await fetch(`${baseUrl}/rest/api/3/issue/${issueKey}/attachments`, {
//       method: "POST",
//       headers: {
//         "Authorization": `Basic ${auth}`,
//         "X-Atlassian-Token": "no-check"
//       },
//       body: form
//     });

//     console.log("📎 Uploaded recording to Jira");

//   } catch (err) {
//     console.error("❌ Failed to upload recording:", err);
//   }
// }
