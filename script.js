document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // ==========================================================================
    // THEME ENGINE (DARK / LIGHT MODE)
    // ==========================================================================
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Detect user's saved preference or system theme
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
        updateThemeToggleIcon(savedTheme);
    } else {
        const defaultTheme = systemPrefersDark ? 'dark' : 'light';
        htmlElement.setAttribute('data-theme', defaultTheme);
        updateThemeToggleIcon(defaultTheme);
    }

    // Toggle theme on button click
    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeToggleIcon(newTheme);
    });

    function updateThemeToggleIcon(theme) {
        // Redraw lucide icons inside theme-toggle button
        const moonIcon = document.querySelector('.theme-toggle-btn .moon-icon');
        const sunIcon = document.querySelector('.theme-toggle-btn .sun-icon');
        if (theme === 'dark') {
            moonIcon.style.display = 'block';
            sunIcon.style.display = 'none';
        } else {
            moonIcon.style.display = 'none';
            sunIcon.style.display = 'block';
        }
    }

    // ==========================================================================
    // MOBILE NAVIGATIONDRAWER MENU
    // ==========================================================================
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileNavMenu = document.getElementById('mobile-nav-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    mobileMenuToggle.addEventListener('click', () => {
        const isOpen = mobileNavMenu.classList.toggle('open');
        mobileMenuToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when clicking a link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileNavMenu.classList.remove('open');
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        });
    });

    // ==========================================================================
    // NAVBAR HIDE / SHOW ON SCROLL & ACTIVE LINK NAVIGATION TRACKER
    // ==========================================================================
    const header = document.getElementById('main-header');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        // Hide/Show navbar
        if (window.scrollY > lastScrollY && window.scrollY > 100) {
            header.classList.add('hidden-nav');
        } else {
            header.classList.remove('hidden-nav');
        }
        lastScrollY = window.scrollY;
    }, { passive: true });

    // Track active navigation links based on scroll section
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileNavLinks = document.querySelectorAll('.mobile-link');

    const activeLinkObserverOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px', // Trigger when section occupies the middle portion
        threshold: 0
    };

    const activeLinkObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                // Update Desktop Links
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                // Update Mobile Links
                mobileNavLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, activeLinkObserverOptions);

    sections.forEach(section => activeLinkObserver.observe(section));

    // ==========================================================================
    // SCROLL REVEAL ANIMATION (ENTRANCE OBSERVER)
    // ==========================================================================
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealObserverOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Once loaded, stop observing
                revealObserver.unobserve(entry.target);
            }
        });
    }, revealObserverOptions);

    revealElements.forEach(element => revealObserver.observe(element));

    // ==========================================================================
    // GITHUB PROJECTS DYNAMIC FETCHING & FALLBACK
    // ==========================================================================
    const projectsLoading = document.getElementById('projects-loading');
    const projectsContainer = document.getElementById('projects-container');
    const githubUser = 'kavitahidakal2006';

    // Project-specific presentation details for selected repositories
    const liveDemoLinks = {
        'career_path_ai-': 'https://careerpathai-tau.vercel.app/'
    };

    const projectDisplayNames = {
        'career_path_ai-': 'CareerPath AI'
    };

    const projectDescriptions = {
        'career_path_ai-': 'An AI-powered career guidance platform that helps students identify skill gaps, generate personalized career roadmaps, and track their learning progress.'
    };

    const projectTechStacks = {
        'career_path_ai-': ['React', 'TypeScript', 'Firebase', 'Gemini AI']
    };

    // Rich fallbacks mapping repository names to beautiful detailed information
    const fallbackProjects = [
        {
            name: "graphics-editor",
            html_url: `https://github.com/${githubUser}/graphics-editor`,
            description: "An interactive, client-side vector graphics editor built on HTML5 Canvas. Supports shapes drawing, layering, custom palettes, resizing, scaling, and canvas state exporting.",
            language: "JavaScript / HTML5",
            topics: ["canvas", "graphics-programming", "gui-design", "frontend"],
            stargazers_count: 2
        },
        {
            name: "acp-mini-project",
            html_url: `https://github.com/${githubUser}/acp-mini-project`,
            description: "Advanced Computer Programming mini-project. Implements highly optimized core algorithms (sorting/searching), file systems, object-oriented concepts, and clear diagnostic outputs.",
            language: "Java / C++",
            topics: ["algorithms", "oop", "data-structures", "academic-project"],
            stargazers_count: 1
        },
        {
            name: 'career_path_ai-',
            html_url: `https://github.com/${githubUser}/career_path_ai-`,
            description: projectDescriptions['career_path_ai-'],
            language: 'TypeScript',
            topics: projectTechStacks['career_path_ai-'],
            stargazers_count: 0
        }
    ];

    async function fetchGitHubProjects() {
        try {
            // We set a timeout for the fetch to avoid hanging infinite loads
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);

            const response = await fetch(`https://api.github.com/users/${githubUser}/repos`, {
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`Failed to fetch: ${response.status}`);
            }

            const repos = await response.json();
            
            // Filter out empty e-portfolio or fork repos if necessary, only show important ones
            const relevantRepos = repos.filter(repo => !['e-portfolio', 'Proffesional_Portfolio'].includes(repo.name) && !repo.fork);
            
            if (relevantRepos.length === 0) {
                renderProjects(fallbackProjects, true);
            } else {
                // Enhance repos with our rich mock details if description is null
                const enhancedRepos = relevantRepos.map(repo => {
                    const fallback = fallbackProjects.find(fp => fp.name.toLowerCase() === repo.name.toLowerCase());
                    if (fallback) {
                        return {
                            ...repo,
                            description: repo.description || fallback.description,
                            language: repo.language || fallback.language,
                            topics: repo.topics && repo.topics.length > 0 ? repo.topics : fallback.topics
                        };
                    }
                    return repo;
                });
                renderProjects(enhancedRepos, false);
            }
        } catch (error) {
            console.warn("GitHub API error, rendering fallback projects:", error.message);
            renderProjects(fallbackProjects, true);
        }
    }

    function renderProjects(projects, isFallback = false) {
        projectsLoading.classList.add('hidden');
        projectsLoading.style.display = 'none';
        projectsContainer.classList.remove('hidden');
        projectsContainer.innerHTML = '';

        projects.forEach(project => {
            const card = document.createElement('div');
            card.className = 'project-card';
            
            // Build technologies list HTML
            let techHTML = '';
            const techs = projectTechStacks[project.name]
                || (project.topics && project.topics.length > 0
                    ? project.topics.slice(0, 4)
                    : (project.language ? [project.language] : ['Tech']));
                
            techs.forEach(tech => {
                techHTML += `<span class="tech-tag">${tech}</span>`;
            });

            card.innerHTML = `
                <div class="project-card-inner">
                    <div class="project-meta">
                        <div class="project-folder-icon">
                            <i data-lucide="folder" style="width: 36px; height: 36px;"></i>
                        </div>
                        <div class="project-links">
                            <a href="${project.html_url}" target="_blank" rel="noopener noreferrer" class="project-link-btn" title="View Source on GitHub" aria-label="GitHub repository Link">
                                <i data-lucide="github" style="width: 18px; height: 18px;"></i>
                            </a>
                            <a href="${liveDemoLinks[project.name] || project.html_url}" target="_blank" rel="noopener noreferrer" class="project-link-btn" title="View Project Live" aria-label="Project Live Link">
                                <i data-lucide="external-link" style="width: 18px; height: 18px;"></i>
                            </a>
                        </div>
                    </div>
                    <div class="project-details">
                        <h3>${projectDisplayNames[project.name] || project.name.replace(/[-_]/g, ' ')}</h3>
                        <p class="project-desc">${projectDescriptions[project.name] || project.description || 'A software application built using modern programming workflows.'}</p>
                    </div>
                </div>
                <div class="project-footer">
                    <div class="project-tech-stack">
                        ${techHTML}
                    </div>
                    <div class="project-stars">
                        <i data-lucide="star"></i>
                        <span>${project.stargazers_count || 0}</span>
                    </div>
                </div>
            `;
            
            projectsContainer.appendChild(card);
        });

        // Re-run lucide renderer on the newly generated elements
        lucide.createIcons();
    }

    // Initialize Projects Fetch
    fetchGitHubProjects();

    // ==========================================================================
    // CONTACT FORM CLIENT-SIDE SUBMISSION & UX VALIDATION
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('form-name').value.trim();
        const email = document.getElementById('form-email').value.trim();
        const subject = document.getElementById('form-subject').value.trim();
        const message = document.getElementById('form-message').value.trim();

        if (!name || !email || !subject || !message) {
            showFeedback('Please fill out all fields.', 'error');
            return;
        }

        // Mock Submission animation state
        const submitBtn = contactForm.querySelector('.form-submit-btn');
        const submitBtnText = submitBtn.querySelector('span');
        const originalText = submitBtnText.textContent;
        
        submitBtn.disabled = true;
        submitBtnText.textContent = 'Sending...';

        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtnText.textContent = originalText;
            
            showFeedback('Thank you! Your message has been sent successfully.', 'success');
            contactForm.reset();
        }, 1500);
    });

    function showFeedback(msg, status) {
        formFeedback.textContent = msg;
        formFeedback.className = `form-feedback-message ${status}`;
        
        // Hide message after 5 seconds
        setTimeout(() => {
            formFeedback.style.display = 'none';
        }, 5000);
    }

    // Set Footer Year
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
