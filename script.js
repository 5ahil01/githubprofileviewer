class GitHubProfileViewer {
  constructor() {
    this.apiUrl = "https://api.github.com/users/";
    this.initEventListeners();
  }

  initEventListeners() {
    const searchBtn = document.getElementById("searchBtn");
    const usernameInput = document.getElementById("usernameInput");

    searchBtn.addEventListener("click", () => this.searchProfile());
    usernameInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.searchProfile();
      }
    });

    // Optional: Add input validation on typing
    usernameInput.addEventListener("input", (e) => {
      const value = e.target.value;
      // Remove invalid characters for GitHub usernames
      e.target.value = value.replace(/[^a-zA-Z0-9\-]/g, "");
    });
  }

  async searchProfile() {
    const username = document.getElementById("usernameInput").value.trim();

    if (!username) {
      this.showError("Please enter a GitHub username");
      return;
    }

    // Basic username validation
    if (username.length > 39) {
      this.showError("GitHub usernames cannot be longer than 39 characters");
      return;
    }

    this.showLoading();
    this.hideError();
    this.hideProfile();

    try {
      const response = await fetch(`${this.apiUrl}${username}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(
            "User not found. Please check the username and try again."
          );
        } else if (response.status === 403) {
          throw new Error("API rate limit exceeded. Please try again later.");
        } else if (response.status >= 500) {
          throw new Error("GitHub server error. Please try again later.");
        } else {
          throw new Error(`Failed to fetch user data (${response.status})`);
        }
      }

      const userData = await response.json();
      this.displayProfile(userData);
    } catch (error) {
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        this.showError("Network error. Please check your internet connection.");
      } else {
        this.showError(error.message);
      }
    } finally {
      this.hideLoading();
    }
  }

  displayProfile(user) {
    try {
      // Basic profile info
      document.getElementById("avatar").src = user.avatar_url || "";
      document.getElementById("avatar").alt = `${user.login}'s avatar`;
      document.getElementById("name").textContent = user.name || user.login;
      document.getElementById("username").textContent = `@${user.login}`;
      document.getElementById("bio").textContent =
        user.bio || "No bio available";

      // Stats with number formatting
      document.getElementById("repositories").textContent = this.formatNumber(
        user.public_repos
      );
      document.getElementById("followers").textContent = this.formatNumber(
        user.followers
      );
      document.getElementById("following").textContent = this.formatNumber(
        user.following
      );

      // Optional details
      this.setOptionalDetail("location", user.location, "locationDetail");
      this.setOptionalDetail("company", user.company, "companyDetail");
      this.setOptionalDetail("email", user.email, "emailDetail");

      // Handle blog/website
      if (user.blog) {
        const blogLink = document.getElementById("blog");
        const blogUrl = user.blog.startsWith("http")
          ? user.blog
          : `https://${user.blog}`;
        blogLink.href = blogUrl;
        blogLink.textContent = user.blog;
        document.getElementById("blogDetail").classList.remove("hidden");
      } else {
        document.getElementById("blogDetail").classList.add("hidden");
      }

      // Join date
      const joinDate = new Date(user.created_at);
      const formattedDate = joinDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      document.getElementById("joined").textContent = `Joined ${formattedDate}`;

      this.showProfile();
    } catch (error) {
      this.showError("Error displaying profile data");
      console.error("Profile display error:", error);
    }
  }

  setOptionalDetail(elementId, value, containerId) {
    const element = document.getElementById(elementId);
    const container = document.getElementById(containerId);

    if (value && value.trim()) {
      element.textContent = value.trim();
      container.classList.remove("hidden");
    } else {
      container.classList.add("hidden");
    }
  }

  formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  }

  showLoading() {
    document.getElementById("loading").classList.remove("hidden");
    document.getElementById("searchBtn").disabled = true;
    document.getElementById("searchBtn").textContent = "Searching...";
  }

  hideLoading() {
    document.getElementById("loading").classList.add("hidden");
    document.getElementById("searchBtn").disabled = false;
    document.getElementById("searchBtn").textContent = "Search";
  }

  showError(message) {
    const errorElement = document.getElementById("errorMessage");
    errorElement.textContent = message;
    errorElement.classList.remove("hidden");

    // Auto-hide error after 5 seconds
    setTimeout(() => {
      this.hideError();
    }, 5000);
  }

  hideError() {
    document.getElementById("errorMessage").classList.add("hidden");
  }

  showProfile() {
    const profileCard = document.getElementById("profileCard");
    profileCard.classList.remove("hidden");
    // Trigger animation with a small delay
    setTimeout(() => {
      profileCard.classList.add("show");
    }, 100);
  }

  hideProfile() {
    const profileCard = document.getElementById("profileCard");
    profileCard.classList.remove("show");
    setTimeout(() => {
      profileCard.classList.add("hidden");
    }, 300);
  }
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new GitHubProfileViewer();

  // Optional: Show a sample search on load
  const urlParams = new URLSearchParams(window.location.search);
  const username = urlParams.get("user");
  if (username) {
    document.getElementById("usernameInput").value = username;
    // Auto-search if username is provided in URL
    setTimeout(() => {
      document.getElementById("searchBtn").click();
    }, 500);
  }
});

// Optional: Add keyboard shortcut (Ctrl+K or Cmd+K) to focus search
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    document.getElementById("usernameInput").focus();
  }
});
