// 动态筛选时间线卡片的脚本，兼容所有浏览器
function filterTimeline(category) {
  // 管理导航标签的激活状态
  const tabs = document.querySelectorAll(".filter-tab");
  tabs.forEach((tab) => tab.classList.remove("active"));

  const activeTab = document.getElementById("filter-" + category);
  if (activeTab) {
    activeTab.classList.add("active");
  }

  // 根据 data-category 匹配结果显示或隐藏时间线条目
  const items = document.querySelectorAll(".milestone-item");
  items.forEach((item) => {
    // 私密里程碑在未解锁时不参与筛选显示
    if (
      item.classList.contains("secret-label") &&
      !item.classList.contains("revealed")
    ) {
      item.classList.remove("active-filter");
      return;
    }

    if (category === "all" || item.getAttribute("data-category") === category) {
      item.classList.add("active-filter");
    } else {
      item.classList.remove("active-filter");
    }
  });
}

// 切换学术引用抽屉的展开/收起
function toggleCitation(id) {
  const block = document.getElementById("citation-" + id);
  if (block) {
    block.classList.toggle("active");
  }
}

// 将格式化的 BibTeX 引用块复制到剪贴板
function copyCitation(id) {
  const textContainer = document.getElementById("citation-text-" + id);
  if (!textContainer) return;

  navigator.clipboard
    .writeText(textContainer.textContent)
    .then(() => {
      const copyButton = document.querySelector(
        "#citation-" + id + " .btn-copy-citation",
      );
      if (copyButton) {
        const originalText = copyButton.textContent;
        copyButton.textContent = "已复制!";
        copyButton.style.backgroundColor = "#10b981";
        setTimeout(() => {
          copyButton.textContent = originalText;
          copyButton.style.backgroundColor = "";
        }, 2000);
      }
    })
    .catch((err) => {
      console.error("复制到剪贴板失败", err);
    });
}

// ========== 私密里程碑密码配置 ==========
const SECRET_PASSWORD = "123456";

let secretUnlocked = false;

// 显示密码输入弹窗
function showSecretModal() {
  const overlay = document.getElementById("secret-modal-overlay");
  if (overlay) {
    overlay.classList.add("active");
    const input = document.getElementById("secret-modal-input");
    if (input) {
      input.value = "";
      input.classList.remove("error");
      input.focus();
    }
    updateSecretHint("");
  }
}

// 关闭密码输入弹窗
function closeSecretModal() {
  const overlay = document.getElementById("secret-modal-overlay");
  if (overlay) {
    overlay.classList.remove("active");
  }
}

// 更新弹窗提示文字
function updateSecretHint(text) {
  const hint = document.getElementById("secret-modal-hint");
  if (hint) {
    hint.textContent = text;
  }
}

// 验证密码并解锁私密里程碑
function verifySecretPassword() {
  const input = document.getElementById("secret-modal-input");
  if (!input) return;

  const password = input.value.trim();

  if (password === SECRET_PASSWORD) {
    secretUnlocked = true;
    closeSecretModal();
    revealSecretMilestones();
    updateKeyButtonState(true);
    // 存储解锁状态到 sessionStorage（关闭浏览器标签页后失效）
    sessionStorage.setItem("secret_unlocked", "true");
  } else {
    input.classList.add("error");
    updateSecretHint("输入错误, 请勿输入");
    input.value = "";
    input.focus();
    // 300ms 后移除抖动动画，允许再次触发
    setTimeout(() => input.classList.remove("error"), 300);
  }
}

// 显示所有私密里程碑
function revealSecretMilestones() {
  const secretItems = document.querySelectorAll(".milestone-item.secret-label");
  secretItems.forEach((item) => {
    item.classList.add("revealed");
  });
  // 重新应用当前筛选
  const activeTab = document.querySelector(".filter-tab.active");
  if (activeTab) {
    const category = activeTab.id.replace("filter-", "");
    filterTimeline(category);
  }
}

// 更新钥匙按钮状态（保留兼容，当前无按钮时为空操作）
function updateKeyButtonState(unlocked) {
  // 钥匙按钮已移除，此函数保留用于未来扩展
}

// 页面加载时检查是否已解锁
document.addEventListener("DOMContentLoaded", () => {
  // 检查 sessionStorage 中的解锁状态
  if (sessionStorage.getItem("secret_unlocked") === "true") {
    secretUnlocked = true;
    revealSecretMilestones();
    updateKeyButtonState(true);
  }

  // 绑定 & 符号双击事件触发密码弹窗
  const ampersand = document.getElementById("secret-ampersand");
  if (ampersand) {
    ampersand.addEventListener("dblclick", (e) => {
      e.preventDefault();
      if (secretUnlocked) {
        // 已解锁时双击可锁定
        secretUnlocked = false;
        sessionStorage.removeItem("secret_unlocked");
        document
          .querySelectorAll(".milestone-item.secret-label")
          .forEach((item) => {
            item.classList.remove("revealed");
            item.classList.remove("active-filter");
          });
        updateKeyButtonState(false);
      } else {
        showSecretModal();
      }
    });
  }

  // 绑定关闭按钮
  const closeBtn = document.getElementById("secret-modal-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeSecretModal);
  }

  // 绑定弹窗关闭事件
  const overlay = document.getElementById("secret-modal-overlay");
  if (overlay) {
    // 点击遮罩层关闭
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeSecretModal();
      }
    });
  }

  // 绑定确认按钮
  const confirmBtn = document.getElementById("secret-modal-confirm");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", verifySecretPassword);
  }

  // 绑定回车键提交
  const input = document.getElementById("secret-modal-input");
  if (input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        verifySecretPassword();
      }
    });
  }
});
