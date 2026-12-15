"use strict";

// ページ本体が読み込まれたタイミングで実行するコード
window.addEventListener(
  "DOMContentLoaded",
  function () {
    // 1.localStorageが使えるか 確認
    if (typeof localStorage === "undefined") {
      window.alert("このブラウザはLocal Storage機能が実装されていません");
      return;
    } else {
      viewStorage(); // Local Storageが使えるときだけ、イベントリスナーを仕込む
      saveLocalStorage();
      delLocalStorage();
      allClearLocalStorage();
      selectTable();
    }
  },
  false
);

// ==========================================
// 10種類の異なる効果音を鳴らす関数 (Web Audio API)
// ==========================================
function playPopSound(soundName) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioContext();
  const now = ctx.currentTime;

  function beep(freq, startTime, duration, type = "sine", vol = 0.15) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  switch (soundName) {
    case "save_error": // 1. 保存時の入力エラー
      beep(150, now, 0.12, "sawtooth");
      beep(130, now + 0.15, 0.2, "sawtooth");
      break;
    case "save_confirm": // 2. 保存確認
      beep(523.25, now, 0.12, "sine");
      beep(659.25, now + 0.1, 0.18, "sine");
      break;
    case "save_success": // 3. 保存完了
      beep(523.25, now, 0.1, "triangle");
      beep(659.25, now + 0.08, 0.1, "triangle");
      beep(783.99, now + 0.16, 0.1, "triangle");
      beep(1046.5, now + 0.24, 0.25, "triangle");
      break;
    case "del_confirm": // 4. 複数削除確認
      beep(440, now, 0.1, "sine");
      beep(587.33, now + 0.1, 0.15, "sine");
      break;
    case "del_success": // 5. 複数削除完了
      beep(783.99, now, 0.1, "sine");
      beep(1046.5, now + 0.09, 0.2, "sine");
      break;
    case "trash_confirm": // 6. ゴミ箱アイコン削除確認
      beep(392.0, now, 0.1, "triangle");
      beep(523.25, now + 0.09, 0.15, "triangle");
      break;
    case "trash_success": // 7. ゴミ箱アイコン削除完了
      beep(659.25, now, 0.1, "sine");
      beep(880.0, now + 0.08, 0.1, "sine");
      beep(1174.66, now + 0.16, 0.2, "sine");
      break;
    case "allclear_confirm": // 8. 全削除確認
      beep(587.33, now, 0.12, "square", 0.08);
      beep(440.0, now + 0.14, 0.18, "square", 0.08);
      break;
    case "allclear_success": // 9. 全削除完了
      beep(880.0, now, 0.1, "triangle");
      beep(659.25, now + 0.08, 0.1, "triangle");
      beep(523.25, now + 0.16, 0.1, "triangle");
      beep(1046.5, now + 0.25, 0.25, "triangle");
      break;
    case "select_error": // 10. 選択エラー
      beep(170, now, 0.25, "sawtooth");
      break;
  }
}

// 2.localStorageへの保存（ほぞん）の関数
function saveLocalStorage() {
  // HTMLのid名「save」の要素を取得しセット
  const save = document.getElementById("save");

  // イベントリスナーを追加
  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault(); // デフォルトの動作をキャンセル

      // HTMLのid名から要素を取得しセット
      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      // 値の入力チェック
      if (key == "" || value == "") {
        playPopSound("save_error");
        Swal.fire({
          title: "Memo app", //タイトルをここに設定
          html: "Key、Memoはいずれも必須です。", //メッセージ内容をここに設定
          type: "error", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
          allowOutsideClick: false, //枠外クリックは許可しない
        });
        return;
      } else {
        let w_msg =
          "LocalStorageに\n「" +
          key +
          " " +
          value +
          "」\nを保存 (save) しますか?";
        playPopSound("save_confirm");
        Swal.fire({
          title: "Memo app", //タイトルをここに設定
          html: w_msg, //メッセージ内容をここに設定
          type: "question", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
          showCancelButton: true, // キャンセルボタンの表示
        }).then(function (result) {
          //確認（かくにん）ダイアログで「OK」を押されたとき、保存（ほぞん）する
          if (result.value === true) {
            localStorage.setItem(key, value);
            viewStorage(); //localStorageからのデータの取得（しゅとく）とテーブルへ表示（ひょうじ）
            let w_msg =
              "LocalStorageに" +
              key +
              " " +
              value +
              "を保存（ほぞん）しました。";
            playPopSound("save_success");
            Swal.fire({
              title: "Memo app",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
}
// 3.localStorageから選択されている行を削除（さくじょ）
function delLocalStorage() {
  const del = document.getElementById("del");
  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const chkbox1 = document.getElementsByName("chkbox1");
      const table1 = document.getElementById("table1");
      let w_cnt = 0;
      w_cnt = selectCheckBox("del");

      if (w_cnt >= 1) {
        let w_msg =
          "LocalStorageから選択されている" +
          w_cnt +
          "件を削除 (delete) しますか?"; //
        playPopSound("del_confirm");
        Swal.fire({
          title: "Memo app",
          html: w_msg,
          type: "question",
          showCancelButton: true,
        }).then(function (result) {
          //確認（かくにん）ダイアログで「OK」を押されたとき、削除（さくじょ）する
          if (result.value) {
            for (let i = 0; i < chkbox1.length; i++) {
              if (chkbox1[i].checked) {
                localStorage.removeItem(
                  table1.rows[i + 1].cells[1].firstChild.data
                );
              }
            }
            viewStorage(); //localStorageからのデータの取得（しゅとく）とテーブルへ表示（ひょうじ）
            let w_msg =
              "LocalStorageから" + w_cnt + "件を削除 (delete) しました。";
            playPopSound("del_success");
            Swal.fire({
              title: "Memo app",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
  const table1 = document.getElementById("table1");
  table1.addEventListener("click", (e) => {
    if (e.target.classList.contains("trash") === true) {
      let index = e.target.parentNode.parentNode.rowIndex;
      const key = table1.rows[index].cells[1].firstChild.data;
      const value = table1.rows[index].cells[2].firstChild.data;
      let w_delete = `LocalStorageから\n 「${key} ${value}」\nを削除しますか？`;
      playPopSound("trash_confirm");
      Swal.fire({
        title: "Memo app",
        html: w_delete,
        type: "question",
        showCancelButton: true,
      }).then((result) => {
        if (result.value === true) {
          localStorage.removeItem(key);
          viewStorage();
          let w_msg = `LocalStorageから${key} ${value}を削除(delete)しました!`;
          playPopSound("trash_success");
          Swal.fire({
            title: "Memo app",
            html: w_msg,
            type: "success",
            allowOutsideClick: false,
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    }
  });
}

// 4.localStorageからすべて削除（さくじょ）
function allClearLocalStorage() {
  const allClear = document.getElementById("allClear");
  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      let w_msg =
        "LocalStorageのデータをすべて削除 (all clear) します。\nよろしいですか?";
      playPopSound("allclear_confirm");
      Swal.fire({
        title: "Memo app",
        html: w_msg,
        type: "question",
        showCancelButton: true,
      }).then(function (result) {
        if (result.value) {
          localStorage.clear();
          viewStorage();
          let w_msg = "LocalStorageのデータをすべて削除 (all clear) しました。";
          // window.alert(w_msg);
          playPopSound("allclear_success");
          Swal.fire({
            title: "Memo app",
            html: w_msg,
            type: "success",
            allowOutsideClick: false,
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false
  );
}

// 5. データ選択（せんたく）
function selectTable() {
  const Select = document.getElementById("select");
  Select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      selectCheckBox("select");
    },
    false
  );
}

// テーブルからデータ選択（せんたく）
function selectCheckBox(mode) {
  let w_cnt = 0;
  const chkbox1 = document.getElementsByName("chkbox1");
  const table1 = document.getElementById("table1");
  let w_textKey = "";
  let w_textMemo = "";

  for (let i = 0; i < chkbox1.length; i++) {
    if (chkbox1[i].checked) {
      if (w_cnt === 0) {
        w_textKey = table1.rows[i + 1].cells[1].firstChild.data;
        w_textMemo = table1.rows[i + 1].cells[2].firstChild.data;
        //return (w_sel = "1");//
      }
      w_cnt++;
    }
  }

  document.getElementById("textKey").value = w_textKey;
  document.getElementById("textMemo").value = w_textMemo;

  if (mode === "select") {
    if (w_cnt === 1) {
      return w_cnt;
    } else {
      playPopSound("select_error");
      Swal.fire({
        title: "Memo app",
        html: "1つ選択 (select) してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }

  if (mode === "del") {
    if (w_cnt >= 1) {
      return w_cnt;
    } else {
      playPopSound("select_error");
      Swal.fire({
        title: "Memo app",
        html: "1つ以上選択 (select) してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }
}

function viewStorage() {
  const list = document.getElementById("list");

  // htmlのテーブル初期化（しょきか）
  while (list.rows[0]) {
    list.deleteRow(0);
  }

  // localStorageすべての情報（じょうほう）の取得（しゅとく）
  for (let i = 0; i < localStorage.length; i++) {
    let w_key = localStorage.key(i);

    if (w_key.startsWith("wls-")) {
      continue;
    }
    // localStorageのキーと値（あたい）を表示（ひょうじ）
    let tr = document.createElement("tr");
    let td1 = document.createElement("td");
    let td2 = document.createElement("td");
    let td3 = document.createElement("td");
    let td4 = document.createElement("td");

    list.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4);

    td1.innerHTML = "<input name='chkbox1' type='checkbox'>";
    td2.innerHTML = w_key;
    td3.innerHTML = localStorage.getItem(w_key);
    td4.innerHTML = "<img src='img/Trash_icon.PNG' class='trash'>";
  }

  $("#table1").tablesorter({
    sortList: [[1, 0]],
  });

  $("#table1").trigger("update");
}
