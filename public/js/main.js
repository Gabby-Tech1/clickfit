$(function () {
  "use strict";

  $("#year").text(new Date().getFullYear());


  var $nav = $("#mainNav");
  function onScroll() {
    if ($(window).scrollTop() > 60) {
      $nav.addClass("scrolled");
    } else {
      $nav.removeClass("scrolled");
    }
  }
  $(window).on("scroll", onScroll);
  onScroll();

  $('a[href^="#"]').on("click", function (e) {
    var target = $(this.getAttribute("href"));
    if (target.length) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: target.offset().top - 70 }, 600);

      var menu = document.getElementById("navMenu");
      if (menu && menu.classList.contains("show") && window.bootstrap) {
        (bootstrap.Collapse.getInstance(menu) ||
          new bootstrap.Collapse(menu, { toggle: false })).hide();
      }
    }
  });

  var $navLinks = $('#navMenu .nav-link[href^="#"]');
  function scrollSpy() {
    var scrollPos = $(window).scrollTop() + 130; 
    var currentHref = null;

    $navLinks.each(function () {
      var target = $(this.getAttribute("href"));
      if (target.length && target.offset().top <= scrollPos) {
        currentHref = this.getAttribute("href");
      }
    });

    if ($(window).scrollTop() + $(window).height() >= $(document).height() - 2) {
      currentHref = $navLinks.last().attr("href");
    }

    $navLinks.removeClass("active");
    if (currentHref) {
      $navLinks.filter('[href="' + currentHref + '"]').addClass("active");
    }
  }
  $(window).on("scroll", scrollSpy);
  scrollSpy();

    //  2. Scroll reveal + animated counters
  function revealOnScroll() {
    var trigger = $(window).scrollTop() + $(window).height() * 0.85;
    $(".reveal:not(.visible)").each(function () {
      var $el = $(this);
      if ($el.offset().top < trigger) {
        var delay = $el.data("delay") || 0;
        setTimeout(function () {
          $el.addClass("visible");
        }, delay);
      }
    });

    // Animate stat counters once they scroll into view
    $(".stat-num:not(.counted)").each(function () {
      var $el = $(this);
      if ($el.offset().top < trigger) {
        $el.addClass("counted");
        var target = parseInt($el.data("count"), 10);
        $({ val: 0 }).animate(
          { val: target },
          {
            duration: 1800,
            easing: "swing",
            step: function () {
              $el.text(Math.floor(this.val).toLocaleString());
            },
            complete: function () {
              $el.text(target.toLocaleString() + "+");
            }
          }
        );
      }
    });
  }
  $(window).on("scroll", revealOnScroll);
  revealOnScroll();

    //  3. Gear Catalog — jQuery AJAX to the REST interface
    //     https://api.restful-api.dev/objects

  var $grid = $("#equipmentGrid");
  var gearTotal = 0;

  // Map a product name to a fitness-gear category + icon
  function categorize(name) {
    var n = (name || "").toLowerCase();
    if (/macbook|laptop|notebook|surface/.test(n))
      return { cat: "laptops", icon: "fa-laptop", label: "Laptop" };
    if (/watch|band/.test(n))
      return { cat: "wearables", icon: "fa-stopwatch", label: "Wearable" };
    if (/airpods|beats|headphone|earbud|buds|audio/.test(n))
      return { cat: "audio", icon: "fa-headphones", label: "Audio" };
    if (/ipad|tab|tablet/.test(n))
      return { cat: "tablets", icon: "fa-tablet-screen-button", label: "Tablet" };
    if (/iphone|pixel|galaxy|phone|oneplus|nokia/.test(n))
      return { cat: "phones", icon: "fa-mobile-screen-button", label: "Phone" };
    return { cat: "other", icon: "fa-dumbbell", label: "Gear" };
  }

  // Skeleton placeholders while the request is in flight
  var skeleton =
    '<div class="col-sm-6 col-lg-4 col-xl-3 gear-skel-col">' +
      '<div class="gear-skeleton">' +
        '<div class="sk sk-top"></div>' +
        '<div class="sk sk-line sk-lg"></div>' +
        '<div class="sk sk-line"></div>' +
        '<div class="sk sk-line"></div>' +
        '<div class="sk sk-line sk-sm"></div>' +
      "</div>" +
    "</div>";
  $grid.html(new Array(8).join(skeleton) + skeleton);

  $.ajax({
    url: "https://api.restful-api.dev/objects",
    method: "GET",
    dataType: "json"
  })
    .done(function (data) {
      $grid.empty();
      gearTotal = data.length;

      var rawLines = [];
      var catCounts = {};

      $.each(data, function (i, obj) {
        var meta = categorize(obj.name);
        catCounts[meta.cat] = {
          label: meta.label + "s",
          count: (catCounts[meta.cat] ? catCounts[meta.cat].count : 0) + 1
        };

        var priceVal = null;
        var specsHtml = "";
        if (obj.data) {
          $.each(obj.data, function (key, value) {
            if (/price/i.test(key)) {
              priceVal = value;
              return; 
            }
            specsHtml +=
              '<li><span class="k">' + key + "</span>" +
              '<span class="v">' + value + "</span></li>";
          });
        }
        if (!specsHtml) {
          specsHtml = '<li class="gear-empty">No extra details available</li>';
        }

        var badge =
          priceVal !== null
            ? '<span class="gear-price">$' + priceVal + "</span>"
            : '<span class="gear-instock"><i class="fa-solid fa-circle-check"></i> In stock</span>';

        var delay = (i % 4) * 80;

        var col =
          '<div class="col-sm-6 col-lg-4 col-xl-3 gear-col reveal" data-delay="' + delay +
            '" data-name="' + String(obj.name).toLowerCase().replace(/"/g, "") +
            '" data-cat="' + meta.cat + '">' +
            '<div class="gear-card">' +
              '<div class="gear-top">' +
                '<span class="gear-icon"><i class="fa-solid ' + meta.icon + '"></i></span>' +
                badge +
              "</div>" +
              '<span class="gear-type">' + meta.label + "</span>" +
              '<h4 class="gear-name">' + obj.name + "</h4>" +
              '<ul class="gear-specs">' + specsHtml + "</ul>" +
              '<div class="gear-foot"><i class="fa-solid fa-hashtag"></i> ID ' + obj.id + "</div>" +
            "</div>" +
          "</div>";
        $grid.append(col);

        var extra = obj.data ? JSON.stringify(obj.data) : "no additional data";
        rawLines.push(
          "#" + (i + 1) + "  [id " + obj.id + "]  " + obj.name + "  ->  " + extra
        );
      });

      // Write the raw information into the dedicated page area
      $("#apiRawArea").text(rawLines.join("\n"));

      // Build category filter chips (All + each category present)
      var chips =
        '<button class="gear-chip active" data-cat="all">All <span>' + gearTotal + "</span></button>";
      $.each(catCounts, function (cat, info) {
        chips +=
          '<button class="gear-chip" data-cat="' + cat + '">' +
          info.label + ' <span>' + info.count + "</span></button>";
      });
      $("#gearFilters").html(chips);
      $("#gearToolbar").removeAttr("hidden");

      applyGearFilter();
      revealOnScroll();
    })
    .fail(function () {
      $grid.html(
        '<div class="col-12 text-center py-4">' +
          '<div class="alert alert-danger d-inline-block">' +
          '<i class="fa-solid fa-triangle-exclamation"></i> ' +
          "Could not load gear from the API. Please try again later." +
          "</div></div>"
      );
    });

  // ---- Live search + category filtering ----
  function applyGearFilter() {
    var q = ($("#gearSearch").val() || "").toLowerCase().trim();
    var cat = $("#gearFilters .gear-chip.active").data("cat") || "all";
    var visible = 0;

    $(".gear-col").each(function () {
      var $c = $(this);
      var matchQ = !q || String($c.data("name")).indexOf(q) !== -1;
      var matchCat = cat === "all" || $c.data("cat") === cat;
      if (matchQ && matchCat) {
        $c.removeClass("d-none");
        visible++;
      } else {
        $c.addClass("d-none");
      }
    });

    $("#gearNoResults").prop("hidden", visible !== 0);
    $("#gearCount").text("Showing " + visible + " of " + gearTotal + " items");
  }

  $("#gearSearch").on("input", applyGearFilter);
  $("#gearFilters").on("click", ".gear-chip", function () {
    $(this).addClass("active").siblings().removeClass("active");
    applyGearFilter();
  });

  // ---- Collapsible raw API response ----
  $("#rawToggle").on("click", function () {
    var $area = $("#apiRawArea");
    $area.prop("hidden", !$area.prop("hidden"));
    $(this).toggleClass("open");
  });

  /* -----------------------------------------------------
     4. Drag & drop / click image upload
  ----------------------------------------------------- */
  var $dropZone = $("#dropZone");
  var $fileInput = $("#fileInput");
  var $status = $("#uploadStatus");
  var $preview = $("#previewGrid");

  // Click to browse
  $dropZone.on("click", function () {
    $fileInput.trigger("click");
  });
  $fileInput.on("change", function () {
    if (this.files.length) {
      uploadFiles(this.files);
    }
  });

  // Drag events
  $dropZone.on("dragover dragenter", function (e) {
    e.preventDefault();
    e.stopPropagation();
    $dropZone.addClass("dragover");
  });
  $dropZone.on("dragleave dragend drop", function (e) {
    e.preventDefault();
    e.stopPropagation();
    $dropZone.removeClass("dragover");
  });
  $dropZone.on("drop", function (e) {
    var files = e.originalEvent.dataTransfer.files;
    if (files.length) {
      uploadFiles(files);
    }
  });

  function uploadFiles(fileList) {
    var formData = new FormData();
    var count = 0;
    $.each(fileList, function (i, file) {
      if (/^image\//.test(file.type)) {
        formData.append("images", file);
        count++;
      }
    });

    if (count === 0) {
      showStatus("warning", "Please choose image files only.");
      return;
    }

    showStatus(
      "info",
      '<span class="spinner-border spinner-border-sm me-2"></span>Uploading ' +
        count +
        " image(s)…"
    );

    $.ajax({
      url: "/upload",
      method: "POST",
      data: formData,
      processData: false,
      contentType: false
    })
      .done(function (res) {
        if (res.success) {
          showStatus("success", '<i class="fa-solid fa-check"></i> ' + res.message);
          $.each(res.files, function (i, f) {
            var item =
              '<div class="preview-item">' +
              '<img src="' + f.url + '" alt="' + f.name + '" />' +
              "</div>";
            $preview.prepend(item);
          });
        } else {
          showStatus("danger", res.message || "Upload failed.");
        }
      })
      .fail(function (xhr) {
        var msg =
          (xhr.responseJSON && xhr.responseJSON.message) ||
          "Upload failed. Is the server running?";
        showStatus("danger", '<i class="fa-solid fa-xmark"></i> ' + msg);
      });

    // reset the input so the same file can be selected again
    $fileInput.val("");
  }

  function showStatus(type, html) {
    $status.html(
      '<div class="alert alert-' + type + ' mb-0">' + html + "</div>"
    );
  }

  $(".testimonial-carousel").owlCarousel({
    loop: true,
    margin: 24,
    nav: true,
    dots: true,
    autoplay: true,
    autoplayTimeout: 5000,
    autoplayHoverPause: true,
    smartSpeed: 600,
    navText: [
      '<i class="fa-solid fa-chevron-left"></i>',
      '<i class="fa-solid fa-chevron-right"></i>'
    ],
    responsive: {
      0: { items: 1 },
      768: { items: 2 },
      1200: { items: 3 }
    }
  });

  /* -----------------------------------------------------
     6. Broken links -> show an error (only main page works)
  ----------------------------------------------------- */
  $(".broken-link").on("click", function (e) {
    e.preventDefault();
    alert("This page is not available in the demo. Only the main page works.");
  });
  $(".broken-link-form").on("submit", function (e) {
    e.preventDefault();
    alert("This feature is not available in the demo. Only the main page works.");
  });
});
