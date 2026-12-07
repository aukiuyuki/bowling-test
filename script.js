script

// HTMLの要素を取得
const camera = document.getElementById("camera");
const recordedVideo = document.getElementById("recordedVideo");

const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status");

// カメラ・録画に使う変数
let stream = null;
let recorder = null;
let chunks = [];

// 撮影開始ボタン
startButton.addEventListener("click", async () => {
    try {
        statusText.textContent = "カメラを起動しています...";

        // カメラを起動
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            },
            audio: false
        });

        // カメラ映像を表示
        camera.srcObject = stream;

        // 録画データを初期化
        chunks = [];

        // MediaRecorderを作成
        recorder = new MediaRecorder(stream);

        // 録画データを保存
        recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        // 録画終了時の処理
        recorder.onstop = () => {
            const blob = new Blob(chunks, {
                type: recorder.mimeType || "video/webm"
            });

            // 撮影した動画を表示
            const videoURL = URL.createObjectURL(blob);
            recordedVideo.src = videoURL;

            statusText.textContent = "撮影が完了しました";
        };

        // 録画開始
        recorder.start();

        startButton.disabled = true;
        stopButton.disabled = false;

        statusText.textContent = "撮影中です";

    } catch (error) {
        console.error("撮影エラー:", error);

        statusText.textContent =
            "カメラを起動できませんでした: " + error.message;

        alert("カメラを起動できませんでした。\n" + error.message);
    }
});

// 撮影終了ボタン
stopButton.addEventListener("click", () => {

    if (recorder && recorder.state === "recording") {
        recorder.stop();
    }

    // カメラを停止
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }

    camera.srcObject = null;

    startButton.disabled = false;
    stopButton.disabled = true;

    statusText.textContent = "撮影を終了しました";
});
