{
  "brand": {
    "name": "NECROLINK",
    "attributes": [
      "premium esports",
      "cyberpunk",
      "high-contrast",
      "fast + kinetic",
      "trustworthy admin tooling",
      "community-first"
    ],
    "visual_style": {
      "mandatory": [
        "black background",
        "dark cyberpunk theme",
        "neon purple + neon blue accents",
        "smooth motion design"
      ],
      "composition": [
        "Bento grid + magazine layout for Home",
        "Glass panels with neon edge highlights",
        "Angular cuts (clip-path) used sparingly on hero + section headers",
        "Subtle scanlines/noise overlay to avoid flat black"
      ]
    }
  },
  "design_tokens": {
    "css_variables": {
      "notes": [
        "Implement in /app/frontend/src/index.css under .dark (primary) and optionally :root for fallback.",
        "Keep background truly black; use elevated surfaces for readability.",
        "Use neon accents as borders/rings/glows, not large gradients (gradient restriction rule still applies, but user requires neon accents—use them as thin strokes/overlays)."
      ],
      "base": {
        "--background": "0 0% 0%",
        "--foreground": "210 40% 98%",
        "--card": "240 6% 6%",
        "--card-foreground": "210 40% 98%",
        "--popover": "240 6% 6%",
        "--popover-foreground": "210 40% 98%",
        "--primary": "268 100% 68%",
        "--primary-foreground": "240 10% 4%",
        "--secondary": "210 100% 60%",
        "--secondary-foreground": "240 10% 4%",
        "--muted": "240 6% 12%",
        "--muted-foreground": "215 20% 70%",
        "--accent": "210 100% 60%",
        "--accent-foreground": "240 10% 4%",
        "--destructive": "0 84% 60%",
        "--destructive-foreground": "210 40% 98%",
        "--border": "240 6% 18%",
        "--input": "240 6% 18%",
        "--ring": "210 100% 60%",
        "--radius": "0.75rem",
        "--chart-1": "268 100% 68%",
        "--chart-2": "210 100% 60%",
        "--chart-3": "190 100% 55%",
        "--chart-4": "290 100% 70%",
        "--chart-5": "230 100% 65%"
      },
      "extended_custom_props": {
        "--nl-black": "#000000",
        "--nl-void": "#07070B",
        "--nl-surface": "rgba(18, 18, 24, 0.72)",
        "--nl-surface-2": "rgba(24, 24, 34, 0.78)",
        "--nl-stroke": "rgba(255,255,255,0.10)",
        "--nl-stroke-2": "rgba(255,255,255,0.16)",
        "--nl-text": "rgba(245,247,255,0.92)",
        "--nl-text-dim": "rgba(245,247,255,0.70)",
        "--nl-text-muted": "rgba(245,247,255,0.56)",
        "--nl-neon-purple": "#B026FF",
        "--nl-neon-blue": "#00D4FF",
        "--nl-neon-blue-2": "#2A7BFF",
        "--nl-neon-purple-2": "#7C3AED",
        "--nl-success": "#2DFFB7",
        "--nl-warning": "#FFD166",
        "--nl-danger": "#FF3B6B",
        "--nl-focus": "rgba(0,212,255,0.55)",
        "--nl-shadow-elev": "0 10px 30px rgba(0,0,0,0.55)",
        "--nl-shadow-glow-blue": "0 0 0 1px rgba(0,212,255,0.25), 0 0 22px rgba(0,212,255,0.18)",
        "--nl-shadow-glow-purple": "0 0 0 1px rgba(176,38,255,0.25), 0 0 22px rgba(176,38,255,0.18)",
        "--nl-shadow-glow-strong": "0 0 0 1px rgba(0,212,255,0.35), 0 0 34px rgba(176,38,255,0.22)",
        "--nl-grid": "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
        "--nl-grid-size": "48px 48px",
        "--nl-scanlines": "repeating-linear-gradient(to bottom, rgba(255,255,255,0.03), rgba(255,255,255,0.03) 1px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 6px)",
        "--nl-noise-url": "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='.18'/%3E%3C/svg%3E"
      }
    },
    "tailwind_utilities_to_add_in_index_css": {
      "@layer utilities": [
        ".nl-surface { background: var(--nl-surface); backdrop-filter: blur(14px); border: 1px solid var(--nl-stroke); box-shadow: var(--nl-shadow-elev); }",
        ".nl-surface-2 { background: var(--nl-surface-2); backdrop-filter: blur(16px); border: 1px solid var(--nl-stroke-2); box-shadow: var(--nl-shadow-elev); }",
        ".nl-grid-bg { background-image: var(--nl-grid); background-size: var(--nl-grid-size); }",
        ".nl-scanlines::before { content: ''; position: absolute; inset: 0; background-image: var(--nl-scanlines); opacity: .35; pointer-events: none; mix-blend-mode: overlay; }",
        ".nl-noise::after { content: ''; position: absolute; inset: 0; background-image: url(\"' + var(--nl-noise-url) + '\"); opacity: .22; pointer-events: none; mix-blend-mode: overlay; }",
        ".nl-neon-border { box-shadow: var(--nl-shadow-glow-strong); border: 1px solid rgba(255,255,255,0.10); }",
        ".nl-glow-blue { box-shadow: var(--nl-shadow-glow-blue); }",
        ".nl-glow-purple { box-shadow: var(--nl-shadow-glow-purple); }",
        ".nl-focus-ring:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--nl-focus), var(--nl-shadow-glow-blue); }",
        ".nl-cut { clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px)); }"
      ]
    }
  },
  "typography": {
    "font_pairing": {
      "heading": {
        "family": "Space Grotesk",
        "fallback": "ui-sans-serif, system-ui",
        "usage": "H1/H2, section headers, card titles",
        "notes": "Space Grotesk reads premium + esports without looking like a sci-fi cliché."
      },
      "body": {
        "family": "IBM Plex Sans",
        "fallback": "ui-sans-serif, system-ui",
        "usage": "Body, tables, forms, admin UI",
        "notes": "Excellent legibility on dark backgrounds."
      },
      "mono": {
        "family": "IBM Plex Mono",
        "usage": "IDs, timers, countdowns, bracket seeds, admin logs"
      }
    },
    "google_fonts_import": {
      "instructions": "Add to /app/frontend/src/index.css (top) or in index.html head via <link>.",
      "css": "@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap');"
    },
    "scale": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight",
      "h2": "text-base md:text-lg text-[color:var(--nl-text-dim)]",
      "section_title": "text-xl sm:text-2xl font-semibold tracking-tight",
      "card_title": "text-base sm:text-lg font-semibold",
      "body": "text-sm sm:text-base leading-relaxed",
      "small": "text-xs sm:text-sm text-[color:var(--nl-text-muted)]",
      "mono_stat": "font-mono text-xs sm:text-sm tracking-wide"
    }
  },
  "layout": {
    "grid_system": {
      "container": "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
      "bento": "grid grid-cols-12 gap-4 sm:gap-6",
      "cards": {
        "default": "rounded-xl",
        "spacing": "p-4 sm:p-6",
        "density_rule": "Use 2–3x more spacing than feels comfortable; avoid cramped esports dashboards."
      }
    },
    "page_shell": {
      "navbar": "sticky top-0 z-50",
      "background": [
        "Body background: pure black",
        "Add subtle grid + noise overlay on Home only",
        "Use glass surfaces for content blocks"
      ],
      "admin_shell": {
        "pattern": "Left sidebar (collapsible) + top utility bar + content area",
        "mobile": "Sidebar becomes Sheet (shadcn Sheet)"
      }
    },
    "page_patterns": {
      "home": {
        "hero": [
          "Left: headline + CTA + quick stats",
          "Right: featured news carousel tile + featured video tile",
          "Below: 3-up bento (Live events countdown, Top-up promo, Leaderboard preview)"
        ],
        "sections": [
          "Breaking News (carousel)",
          "Upcoming Events (countdown cards)",
          "Active Tournaments (bracket preview)",
          "Top Players/Teams (leaderboard preview)",
          "Gallery strip (horizontal scroll)",
          "Recruitment CTA"
        ]
      },
      "news": {
        "list": "Filter bar (Tabs/ToggleGroup) + masonry-ish grid (2 cols tablet, 3 cols desktop)",
        "article": "Reading layout: left content, right sticky TOC + related articles (desktop); single column mobile"
      },
      "events": {
        "list": "Cards with animated countdown + status badge",
        "detail": "Hero banner + schedule timeline + registration CTA + participants"
      },
      "tournaments": {
        "list": "Tournament cards with meta (region, format, prize pool)",
        "detail": "Tabs: Overview | Bracket | Teams | Rules | Streams"
      },
      "leaderboard": {
        "pattern": "Top 3 podium cards + table for rest + user highlight row"
      },
      "members": {
        "directory": "Search + filters + grid of profile cards",
        "profile": "Header (avatar + rank) + tabs (Stats, Heroes, History, Purchases)"
      },
      "topup": {
        "catalog": "Product cards with diamond animation + checkout drawer",
        "checkout": "Two-column desktop: order summary + payment; single column mobile"
      },
      "admin": {
        "overview": "KPI cards + charts + recent activity",
        "permissions": "Admins table + per-permission Switch toggles",
        "crud": "DataTable + Drawer for create/edit"
      }
    }
  },
  "components": {
    "component_path": {
      "shadcn_primary": [
        "/app/frontend/src/components/ui/button.jsx",
        "/app/frontend/src/components/ui/card.jsx",
        "/app/frontend/src/components/ui/badge.jsx",
        "/app/frontend/src/components/ui/navigation-menu.jsx",
        "/app/frontend/src/components/ui/dropdown-menu.jsx",
        "/app/frontend/src/components/ui/sheet.jsx",
        "/app/frontend/src/components/ui/tabs.jsx",
        "/app/frontend/src/components/ui/table.jsx",
        "/app/frontend/src/components/ui/dialog.jsx",
        "/app/frontend/src/components/ui/drawer.jsx",
        "/app/frontend/src/components/ui/sonner.jsx",
        "/app/frontend/src/components/ui/skeleton.jsx",
        "/app/frontend/src/components/ui/input.jsx",
        "/app/frontend/src/components/ui/select.jsx",
        "/app/frontend/src/components/ui/switch.jsx",
        "/app/frontend/src/components/ui/carousel.jsx",
        "/app/frontend/src/components/ui/scroll-area.jsx",
        "/app/frontend/src/components/ui/tooltip.jsx",
        "/app/frontend/src/components/ui/hover-card.jsx",
        "/app/frontend/src/components/ui/pagination.jsx"
      ],
      "recommended_new_components_to_create": [
        "/app/frontend/src/components/NLNavbar.jsx",
        "/app/frontend/src/components/NLFooter.jsx",
        "/app/frontend/src/components/NLHero.jsx",
        "/app/frontend/src/components/NLCountdown.jsx",
        "/app/frontend/src/components/NLBracket.jsx",
        "/app/frontend/src/components/NLLeaderboardTable.jsx",
        "/app/frontend/src/components/NLProfileCard.jsx",
        "/app/frontend/src/components/NLTopUpProductCard.jsx",
        "/app/frontend/src/components/admin/NLAdminShell.jsx",
        "/app/frontend/src/components/admin/NLPermissionsMatrix.jsx",
        "/app/frontend/src/components/NLEmptyState.jsx",
        "/app/frontend/src/components/NLLoadingState.jsx"
      ]
    },
    "navbar_spec": {
      "structure": [
        "Left: NECROLINK wordmark (text) + small neon dot",
        "Center (desktop): nav links",
        "Right: notification bell dropdown + user avatar dropdown",
        "Mobile: hamburger opens Sheet with nav + quick actions"
      ],
      "styling": {
        "container": "nl-surface border-b border-white/10",
        "active_link": "text-white after:content-[''] after:block after:h-[2px] after:bg-[color:var(--nl-neon-blue)] after:shadow-[0_0_12px_rgba(0,212,255,0.35)]",
        "hover": "hover:text-white hover:bg-white/5",
        "notification_dot": "absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[color:var(--nl-neon-purple)] shadow-[0_0_10px_rgba(176,38,255,0.55)]"
      },
      "data_testids": {
        "navbar": "navbar",
        "nav-home": "nav-home-link",
        "nav-events": "nav-events-link",
        "nav-tournaments": "nav-tournaments-link",
        "nav-news": "nav-news-link",
        "nav-leaderboard": "nav-leaderboard-link",
        "nav-members": "nav-members-link",
        "nav-topup": "nav-topup-link",
        "nav-gallery": "nav-gallery-link",
        "nav-staff": "nav-staff-link",
        "nav-recruitment": "nav-recruitment-link",
        "nav-contact": "nav-contact-link",
        "navbar-notifications-button": "navbar-notifications-button",
        "navbar-user-menu-button": "navbar-user-menu-button"
      }
    },
    "buttons": {
      "variants": {
        "primary": {
          "use": "Main CTAs (Register, Join Tournament, Checkout)",
          "classes": "bg-white/5 text-white border border-white/10 hover:border-[color:var(--nl-neon-blue)] hover:shadow-[0_0_0_1px_rgba(0,212,255,0.25),0_0_22px_rgba(0,212,255,0.18)] active:scale-[0.98]",
          "focus": "nl-focus-ring"
        },
        "neon": {
          "use": "High-intent CTA (Top-Up Now)",
          "classes": "bg-[color:var(--nl-neon-blue)] text-black hover:bg-[color:var(--nl-neon-blue-2)] hover:shadow-[0_0_28px_rgba(0,212,255,0.35)] active:scale-[0.98]",
          "notes": "Solid neon fill (not gradient) to respect gradient restrictions and keep readability."
        },
        "secondary": {
          "use": "Less prominent actions",
          "classes": "bg-transparent text-[color:var(--nl-text-dim)] border border-white/10 hover:text-white hover:bg-white/5"
        },
        "ghost": {
          "use": "Icon buttons, table row actions",
          "classes": "bg-transparent hover:bg-white/5 text-[color:var(--nl-text-dim)] hover:text-white"
        },
        "danger": {
          "use": "Ban user, delete",
          "classes": "bg-[color:var(--nl-danger)] text-black hover:brightness-110 active:scale-[0.98]"
        }
      },
      "sizes": {
        "sm": "h-9 px-3 text-sm rounded-lg",
        "md": "h-10 px-4 text-sm rounded-xl",
        "lg": "h-12 px-5 text-base rounded-xl"
      },
      "data_testids": {
        "primary_cta": "primary-cta-button",
        "secondary_cta": "secondary-cta-button"
      }
    },
    "cards": {
      "base": {
        "classes": "nl-surface rounded-xl overflow-hidden relative",
        "hover": "hover:border-white/20 hover:shadow-[0_0_0_1px_rgba(176,38,255,0.18),0_0_22px_rgba(0,212,255,0.12)]",
        "header": "flex items-start justify-between gap-3",
        "meta": "text-xs text-[color:var(--nl-text-muted)]"
      },
      "news_card": {
        "elements": [
          "cover image (AspectRatio)",
          "category badge",
          "title",
          "excerpt",
          "author + date"
        ],
        "interaction": "Hover reveals subtle neon edge + image zoom (scale 1.03)"
      },
      "event_card": {
        "elements": [
          "event name",
          "countdown timer (mono)",
          "status badge (LIVE/UPCOMING/ENDED)",
          "register button"
        ],
        "interaction": "Countdown digits tick animation (Framer Motion)"
      },
      "tournament_card": {
        "elements": [
          "tournament name",
          "format + region",
          "prize pool",
          "CTA: View Bracket"
        ]
      },
      "topup_product_card": {
        "elements": [
          "diamond amount",
          "price",
          "bonus badge",
          "Buy button"
        ],
        "interaction": "Floating diamond icon (y-axis loop) + sparkle on hover"
      }
    },
    "badges": {
      "role_hierarchy": {
        "owner": {"label": "Owner", "classes": "bg-[color:var(--nl-neon-purple)]/15 text-[color:var(--nl-neon-purple)] border border-[color:var(--nl-neon-purple)]/30"},
        "leader": {"label": "Leader", "classes": "bg-[color:var(--nl-neon-blue)]/15 text-[color:var(--nl-neon-blue)] border border-[color:var(--nl-neon-blue)]/30"},
        "admin": {"label": "Admin", "classes": "bg-white/10 text-white border border-white/15"},
        "moderator": {"label": "Moderator", "classes": "bg-[color:var(--nl-success)]/12 text-[color:var(--nl-success)] border border-[color:var(--nl-success)]/25"},
        "member": {"label": "Member", "classes": "bg-white/5 text-[color:var(--nl-text-dim)] border border-white/10"},
        "recruit": {"label": "Recruit", "classes": "bg-[color:var(--nl-warning)]/12 text-[color:var(--nl-warning)] border border-[color:var(--nl-warning)]/25"}
      },
      "news_categories": {
        "pattern": "Use Badge variant=outline with neon edge color per category; keep fill subtle (<= 12% opacity).",
        "mapping": {
          "Patch Notes": "border-[color:var(--nl-neon-blue)]/40 text-[color:var(--nl-neon-blue)]",
          "Hero Releases": "border-[color:var(--nl-neon-purple)]/40 text-[color:var(--nl-neon-purple)]",
          "Hero Revamps": "border-[color:var(--nl-neon-purple-2)]/40 text-[color:var(--nl-neon-purple-2)]",
          "New Skins": "border-[color:var(--nl-neon-blue-2)]/40 text-[color:var(--nl-neon-blue-2)]",
          "Events": "border-[color:var(--nl-warning)]/40 text-[color:var(--nl-warning)]",
          "Collaborations": "border-white/25 text-white/80",
          "Esports": "border-[color:var(--nl-success)]/35 text-[color:var(--nl-success)]",
          "Community News": "border-white/20 text-white/70",
          "NECROLINK News": "border-[color:var(--nl-neon-purple)]/35 text-[color:var(--nl-neon-purple)]"
        }
      }
    },
    "forms": {
      "inputs": {
        "classes": "bg-black/40 border-white/10 focus:border-[color:var(--nl-neon-blue)] focus:ring-0 text-white placeholder:text-white/35",
        "helper": "Use shadcn Form + Input + Label; show errors in red with icon."
      },
      "recruitment_form": {
        "fields": [
          "IGN",
          "MLBB ID",
          "Role (Select)",
          "Rank (Select)",
          "Availability",
          "Why join NECROLINK (Textarea)",
          "Upload screenshot (optional)"
        ],
        "data_testids": {
          "form": "recruitment-form",
          "submit": "recruitment-form-submit-button"
        }
      }
    },
    "tables_admin": {
      "pattern": [
        "Use shadcn Table + sticky header",
        "Row hover: subtle neon underline",
        "Actions: ghost icon buttons with tooltips"
      ],
      "permissions_matrix": {
        "spec": "Admins list left; permissions columns right; each cell is a Switch with tooltip.",
        "switch_classes": "data-[state=checked]:bg-[color:var(--nl-neon-blue)] data-[state=unchecked]:bg-white/10",
        "data_testids": {
          "permissions-table": "admin-permissions-table",
          "permission-switch": "admin-permission-switch"
        }
      }
    },
    "modals_drawers": {
      "use_cases": [
        "Login/Register",
        "Quick checkout",
        "Create/Edit in Admin",
        "Notifications panel"
      ],
      "spec": "Prefer Drawer on mobile, Dialog on desktop. Backdrop: black/70 with subtle blur."
    },
    "toasts": {
      "library": "sonner",
      "style": "Dark glass toast with neon left border indicating type (info=blue, success=green, error=red).",
      "data_testids": {
        "toast": "app-toast"
      }
    }
  },
  "data_viz": {
    "tournament_bracket": {
      "approach": [
        "Mobile: vertical rounds (Accordion or stacked Cards)",
        "Desktop: horizontal ScrollArea with columns per round",
        "Connectors: lightweight CSS pseudo-elements or minimal SVG lines"
      ],
      "component": "NLBracket.jsx",
      "match_card": {
        "classes": "nl-surface rounded-xl p-3 sm:p-4",
        "states": {
          "live": "border-[color:var(--nl-neon-blue)]/30 shadow-[0_0_18px_rgba(0,212,255,0.12)]",
          "completed": "border-white/10",
          "winner": "ring-1 ring-[color:var(--nl-neon-purple)]/40"
        }
      }
    },
    "leaderboard": {
      "pattern": [
        "Top 3 podium cards",
        "Rest in Table with pagination",
        "Highlight current user row"
      ],
      "rank_badges": {
        "1": "bg-[color:var(--nl-neon-blue)] text-black",
        "2": "bg-white/15 text-white",
        "3": "bg-[color:var(--nl-neon-purple)] text-black"
      }
    },
    "charts_admin": {
      "library": "recharts",
      "usage": "Orders over time, active users, tournament registrations",
      "install": "npm i recharts",
      "styling": "Use stroke neon blue, active dot neon purple; grid lines white/10"
    }
  },
  "motion": {
    "library": "Framer Motion (already installed)",
    "principles": [
      "Fast UI: 160–220ms for micro-interactions",
      "Page transitions: 240–360ms",
      "Use spring for hover lift; easeOut for fades",
      "Respect prefers-reduced-motion"
    ],
    "durations": {
      "micro": 0.18,
      "standard": 0.26,
      "page": 0.32
    },
    "easings": {
      "out": "[0.16, 1, 0.3, 1]",
      "inOut": "[0.65, 0, 0.35, 1]"
    },
    "recipes": {
      "card_hover": {
        "motion": "whileHover={{ y: -2, scale: 1.01 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}",
        "notes": "Do not animate layout-heavy properties; keep it transform-only."
      },
      "neon_pulse": {
        "motion": "animate={{ opacity: [0.35, 0.6, 0.35] }} transition={{ duration: 2.4, repeat: Infinity }}",
        "usage": "Live badges, countdown separators"
      },
      "countdown_tick": {
        "motion": "Animate digit change with y translate + opacity; keep subtle."
      },
      "route_transition": {
        "motion": "AnimatePresence with fade + slight y (6px)"
      }
    }
  },
  "iconography": {
    "library": "lucide-react",
    "mapping": {
      "Home": "Home",
      "Events": "Calendar",
      "Tournaments": "Swords",
      "News": "Newspaper",
      "Leaderboard": "Trophy",
      "Members": "Users",
      "Top-Up Center": "Gem",
      "Gallery": "Images",
      "Staff": "Shield",
      "Recruitment": "UserPlus",
      "Contact": "Mail",
      "Admin": "LayoutDashboard",
      "Notifications": "Bell",
      "Search": "Search",
      "Settings": "Settings",
      "Logout": "LogOut"
    }
  },
  "backgrounds_and_effects": {
    "recipes": {
      "global": [
        "Body: bg-black",
        "Use subtle vignette via radial-gradient overlay (<= 20% viewport impact)"
      ],
      "home_hero": {
        "allowed_gradient": "radial-gradient(900px circle at 20% 10%, rgba(0,212,255,0.14), transparent 55%), radial-gradient(900px circle at 80% 20%, rgba(176,38,255,0.12), transparent 55%)",
        "notes": "This is decorative overlay only; keep content on solid/transparent surfaces."
      },
      "grid_noise": {
        "usage": "Home + Admin overview only",
        "implementation": "Wrap main with relative; add absolute overlay div with nl-grid-bg + opacity-20 + pointer-events-none; add noise pseudo-element."
      }
    },
    "neon_glow_recipes": {
      "blue": "0 0 0 1px rgba(0,212,255,0.25), 0 0 22px rgba(0,212,255,0.18)",
      "purple": "0 0 0 1px rgba(176,38,255,0.25), 0 0 22px rgba(176,38,255,0.18)",
      "strong": "0 0 0 1px rgba(0,212,255,0.35), 0 0 34px rgba(176,38,255,0.22)"
    }
  },
  "states": {
    "loading": {
      "pattern": [
        "Use shadcn Skeleton",
        "Add subtle shimmer via background-position animation (only on skeleton elements)"
      ],
      "data_testids": {
        "loading": "page-loading"
      }
    },
    "empty": {
      "pattern": [
        "Use NLEmptyState with icon + title + hint + CTA",
        "Keep copy short and action-oriented"
      ],
      "examples": {
        "news": "No articles in this category yet.",
        "events": "No upcoming events. Check back soon.",
        "members": "No members match your search."
      }
    },
    "error": {
      "pattern": [
        "Inline Alert (shadcn Alert) for form errors",
        "Full-page error card for route failures",
        "Retry button + support link"
      ],
      "data_testids": {
        "error": "page-error"
      }
    }
  },
  "mobile_first": {
    "rules": [
      "Navbar collapses to hamburger (Sheet)",
      "Use Tabs as horizontally scrollable on mobile (ScrollArea wrapper)",
      "Bracket becomes vertical stacked rounds",
      "Tables: convert to cards on xs or enable horizontal scroll",
      "Touch targets >= 44px",
      "Avoid hover-only affordances; provide visible buttons"
    ]
  },
  "performance": {
    "rules": [
      "Lazy-load heavy pages (Admin, Bracket) via route-based code splitting",
      "Use image lazy loading + responsive sizes",
      "Avoid heavy particle canvases by default; if used, keep density low and disable on mobile"
    ],
    "optional_library": {
      "name": "tsparticles",
      "install": "npm i react-tsparticles tsparticles",
      "usage": "Only on Home hero; disable on prefers-reduced-motion and on small screens"
    }
  },
  "image_urls": {
    "hero_background_options": [
      {
        "url": "https://images.unsplash.com/photo-1573767291321-c0af2eaf5266?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwxfHxjeWJlcnB1bmslMjBuZW9uJTIwY2l0eSUyMGFic3RyYWN0JTIwYmFja2dyb3VuZHxlbnwwfHx8Ymx1ZXwxNzgyMzE3OTM5fDA&ixlib=rb-4.1.0&q=85",
        "category": "home-hero",
        "description": "Aerial neon city vibe; use as blurred/low-opacity background layer behind hero glass panels."
      },
      {
        "url": "https://images.unsplash.com/photo-1588007374946-c79543903e8a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHw0fHxjeWJlcnB1bmslMjBuZW9uJTIwY2l0eSUyMGFic3RyYWN0JTIwYmFja2dyb3VuZHxlbnwwfHx8Ymx1ZXwxNzgyMzE3OTM5fDA&ixlib=rb-4.1.0&q=85",
        "category": "decorative",
        "description": "Abstract neon streaks; good for section header banners (opacity <= 0.18)."
      }
    ],
    "esports_event": [
      {
        "url": "https://images.pexels.com/photos/14266493/pexels-photo-14266493.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "home-featured",
        "description": "Arena stage energy; use for featured tournament/news tile cover."
      },
      {
        "url": "https://images.pexels.com/photos/9072394/pexels-photo-9072394.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "gallery",
        "description": "Gaming house setup; use in Gallery grid or as background for Recruitment CTA."
      }
    ]
  },
  "instructions_to_main_agent": {
    "global_setup": [
      "Set app to dark mode by default: add class 'dark' on <html> or root wrapper.",
      "Replace default App.css centered header styles; do not center the entire app container.",
      "Update /app/frontend/src/index.css tokens to match NECROLINK palette above.",
      "Use Space Grotesk for headings and IBM Plex Sans for body; apply via body { font-family } and headings utility classes.",
      "Every interactive element and key info must include data-testid (kebab-case)."
    ],
    "page_build_order": [
      "1) Shell: NLNavbar + routing + footer",
      "2) Home hero + bento sections",
      "3) News list + article",
      "4) Events list + detail (countdown)",
      "5) Tournaments list + detail + bracket",
      "6) Leaderboard",
      "7) Members directory + profile",
      "8) Top-Up catalog + checkout",
      "9) Admin shell + permissions matrix + CRUD tables"
    ],
    "testing": [
      "Add data-testid to: nav links, filters, search inputs, submit buttons, table rows/actions, pagination, dialogs/drawers triggers, and critical stats values.",
      "Prefer stable IDs like data-testid='leaderboard-row-<id>' and 'news-category-filter-<slug>'."
    ]
  },
  "appendix_general_ui_ux_design_guidelines": "<General UI UX Design Guidelines>  \n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
