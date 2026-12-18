# Shortlist: a zero-budget distribution plan

Written 2026-12-18. Covers the 30 days from Monday 21 December 2026 to Tuesday 19 January 2027. Reads with `context.md` and `reports/Future of AI resume builders.md`, and does not repeat them.

## The short version

Shortlist doesn't have a reach problem first. It has a "nobody reaches the paywall" problem, and the reach it does have points at the wrong people. Of 72 signups in the month to 19 November, 6 tailored a resume and 0 paid. Free includes one tailored resume, so a person must start a second job application before any price appears. The X audience you built is founders and developers; the buyers are freshers in marketing, finance, HR, sales and ops, and they hang out somewhere else.

So the plan does three things, in this order:

1. **Talk to every user by hand.** About 150 people have signed up so far. A personal email from the founder costs 3 minutes each and is the only channel here with a real chance of a paid user in week one.
2. **Go where students already ask resume questions, and answer them there.** Indian subreddits get "roast my resume" posts most days (one in r/developersIndia scored 187 on 2026-12-02). The Roast my CV and ATS checker results are the answer, given as help, not pitched.
3. **Borrow audiences instead of building one.** Resume reviewers, career creators, campus clubs and placement coordinators already have the students. The ambassador promo codes already in the admin panel track each partner's users through to "tailored" and "paid", so this needs no new code.

X stays, but as a place to reply to the right accounts and post for students, not to announce features to founders. Directories and one Product Hunt day are a one-time chore for links and AI-answer visibility, not a source of buyers.

Be honest about the ceiling: comparable indie resume tools took months to their first sale and sit at a few hundred dollars a month a year in (sources in the earlier report). A good outcome for these 30 days is 3 to 5 real payers and a clear answer on which one channel to double down on.

## What the research found (and what it couldn't)

Sources were gathered on 2026-12-18 by subagents reading GitHub, Reddit, Indie Hackers, Product Hunt, Starter Story and research blogs. Search-snippet-only sources are marked (snippet). Gaps are listed at the end of this section.

**The X algorithm rewards replies and reading time, not links or likes.** X's open-source ranking code scores each post by predicted actions: replies, reposts, shares, dwell time and follows count for, while "not interested", mute and block count heavily against. It also discounts posts from accounts the viewer doesn't follow, and lifts authors below an impression threshold ([xai-org/x-algorithm README, read 2026-12-18](https://github.com/xai-org/x-algorithm)). A third-party read of the repo's default weights gives reply 5.0 against like 0.7 and "not interested" -55.7 ([Keywords Everywhere, 2026](https://keywordseverywhere.com/news/social-algorithm-updates/x-algorithm-open-source/)); the 2023 code gave a reply that the author then answered a weight of 75 ([twitter/the-algorithm-ml](https://github.com/twitter/the-algorithm-ml/blob/main/projects/home/recap/README.md)). Buffer's study of 18.8M posts found Premium accounts get about 10x the median reach of free ones, text posts beat images and video for engagement, and link posts sit near zero engagement ([Buffer, 2025](https://buffer.com/resources/x-premium-review/)).

**Founder posts fail on audience, not on the algorithm.** A review of 500+ founder posts found personal-journey and problem-discovery posts got about 5.7x the engagement of announcements ([Product Hunt forum](https://www.producthunt.com/p/undefined/why-are-so-many-founder-posts-just-invisible)), and founders under about 500 followers report replies drawing roughly 3x the impressions of their own posts ([Indie Hackers](https://www.indiehackers.com/post/anyone-else-had-no-success-on-twitter-95d73005a1), snippet). An Indian founder with about 200 followers reported signups from build-in-public posts but "hardly any paying users", which is the pattern you're in.

**Students ask for exactly what the free tools do.** "Roast my resume" and resume-review posts appear daily in r/developersIndia and r/Btechtards, and regularly in r/IndiaCareers, r/PlacementsPrep and r/resumesindia ([r/developersIndia, 187 points, 2026-12-02](https://www.reddit.com/r/developersIndia/comments/1yb7yyr/roast_my_resume_6th_sem_student_looking_for/); [r/Btechtards, Hinglish, asking for an ATS checker "that doesn't give low scores to sell its own template"](https://www.reddit.com/r/Btechtards/comments/1lfj8z5/resume_roast_bhai_ats_score_kaise_badhaye/)). r/developersIndia restricts self-promotion: no "promotion websites in the name of giving advice", no paid-service promotion, but "I made this" project posts are allowed ([rules post, 2025-04-07](https://www.reddit.com/r/developersIndia/comments/1jtnw5e/updated_rules_on_selfpromotional_material_on/)). A first-payer thread got the advice "be present where rejections are discussed, explain ATS, don't pitch" ([r/SaaS, 2026-01-07](https://www.reddit.com/r/SaaS/comments/1q6t5x6/got_my_first_paying_customer_yesterday_now_asking/)). In r/resumes, a "Be careful with AI-generated resumes" post scored 48 with 39 comments on 2026-12-13, which suits Shortlist's "only what's in your resume" angle ([link](https://www.reddit.com/r/resumes/comments/1yk0u1o/be_careful_with_aigenerated_resumes/)).

**ATS scores aren't trusted, so a deterministic one is a selling point.** One poster got scores from the 40s to the low 90s for the same resume across five checkers ([r/ResumeTips, 2026-08-14](https://www.reddit.com/r/ResumeTips/comments/1voaozi/best_ats_checker_thats_actually_free_and_accurate/)). Shortlist's score is rule-based and gives the same answer twice. Say so.

**Roast tools rarely go viral on their own; shared results do.** No resume roaster in 2025 or 2026 broke out: Show HN resume tools scored 1 to 5 points ([e.g. Lovelace, 2025-02-18](https://news.ycombinator.com/item?id=43086483)), and Product Hunt roast tools got 7 to 14 followers (snippet). The one large roast success was Wordware's X-profile roast, which spread because people posted their own result ([Wordware blog](https://blog.wordware.ai/twitter-roast-ai-with-llm-orchestration), snippet, self-reported 7.3M users). The lesson: the share card is the distribution, so every roast you post should invite people to post theirs.

**What brought first payers for resume tools.** A Product Hunt #1 day led to ResumeUp.AI's first revenue in about 3 days, then SEO and an AppSumo deal ([Starter Story](https://www.starterstory.com/stories/resumeup-ai)). Aplycat got a first payer within 24 hours of an r/SideProject post, though the top comments were "can't I just ask ChatGPT?" ([r/SideProject, 2025-06-10](https://www.reddit.com/r/SideProject/comments/1l7t4rv/i_got_my_first_paying_customer_within_24h_of/)). ResumeBoostAI reached $1k MRR in about a year from SEO, with free tools as the traffic driver ([Hackernoon, 2024-07-29](https://hackernoon.com/my-ai-resume-maker-website-passes-$1k-in-mrr)). Rezly says affiliates at 33% bring about 10% of its revenue ([Starter Story](https://www.starterstory.com/businesses/rezly-ai/growth-channels)). Standard Resume's growth came from word of mouth, Product Hunt and one partnership with an author (snippet).

**Indian price points sit far below Shortlist's.** Indian resume tools charge ₹19 to ₹49 per resume or ₹299 a month, and one student-posted free tool says competitors charge ₹200 to ₹399 at download; but a ₹49 builder had zero sales at day 22, so a low price alone doesn't sell ([bestcv.in, 2026-08-17](https://www.reddit.com/r/indianstartups/comments/1vqxdcf/); [dev.to, day 22](https://dev.to/trylinkdrop/i-built-a-saas-from-india-heres-day-22-4maa)). An Indian VC guide says rupee pricing, UPI and a short trial over free-forever ([echai.ventures](https://echai.ventures/startingup/after-launch/how-do-i-get-indian-customers-to-pay-for-software)). Note: with the 50% launch offer, Basic is $6 a month, about ₹510, which is close to the ₹509 median Topmate resume review. That comparison is worth using in copy.

**Directories and launch sites.** The freshest lists are small GitHub repos, not the high-star "awesome" lists, which are stale link dumps: [where-to-submit-your-startup](https://github.com/mmmmingos/where-to-submit-your-startup) (1,447 directories tagged free, free with a catch, or paid, plus 312 reported problems, updated weekly), [Awesome-Startup-Launch](https://github.com/avinash201199/Awesome-Startup-Launch) (240+ free listings, an India section and a 4-week sequence) and [product-hunt-alternatives](https://github.com/best-directories/product-hunt-alternatives) (an asset checklist and `?ref=` tagging). A Product Hunt launch SOP warns that consumer and education products fit Product Hunt's maker audience poorly, and says micro-creators usually beat a launch push for a product like this ([Gingiris product-hunt-launch-guide](https://github.com/Gingiris-1031/product-hunt-launch-guide)).

**AI answers cite Reddit, YouTube and listicles; llms.txt does nothing.** Semrush found Reddit the most-cited domain across ChatGPT, Gemini, Perplexity and AI Overviews ([Semrush](https://www.semrush.com/blog/most-cited-domains-ai/)); Peec AI found Reddit, YouTube and LinkedIn cited most, with no single top source ([Search Engine Land](https://searchengineland.com/ai-search-engines-cite-reddit-youtube-and-linkedin-most-study-473138)). Studies of 300k and 137k domains found no measurable effect from llms.txt ([SE Ranking](https://seranking.com/blog/llms-txt/)). The "best free resume builder for freshers India" answers lean on Internshala, Naukri Campus, Masai School and dev.to pages ([Internshala blog](https://internshala.com/blog/?p=27751); [Masai School](https://www.masaischool.com/resources/tools/free-resume-builders); [dev.to](https://dev.to/madan_dhoundiyal_61ef7c1e/best-free-resume-builder-for-freshers-in-india-2026-no-paywall-no-bs-bm8)), plus Capterra India's "Resume Checkers" category ([Capterra](https://www.capterra.in/software/1108698/Resume-Checkers)).

**Gaps.** X keyword search was blocked for the agents, so there are no measured engagement numbers for specific career posts on X. There is no published evidence on campus ambassador or placement-cell results for a small founder, on WhatsApp or Telegram channel promotion results, or on LinkedIn B2C conversion. Treat those channels as tests with a stop rule, not as proven.

## Channels ranked by expected paid users per hour

Every number in this table is my estimate for these 30 days, not a measured rate. "Paid" assumes today's prices with the launch offer. The ranking matters more than the numbers.

| # | Channel | Hours in 30 days | Signups expected | Paid expected | Why it ranks here |
|---|---|---|---|---|---|
| 1 | **Personal email to every signup, plus 15-minute calls** | 8 | 0 (works on people you already have) | 1 to 3 | The ~150 past signups and every new one already chose you. Asking "which job are you applying for? I'll tailor it with you" sends people to the core feature, where the paywall lives. Also the cheapest research there is. |
| 2 | **Reddit, reply-first, in Indian resume threads** | 12 | 30 to 80 | 0 to 2 | Daily demand from the exact audience, threads with 60 to 190 upvotes, and Reddit is the most-cited source in AI answers, so good replies pay twice. Slow at first: accounts need karma and goodwill. |
| 3 | **Borrowed audiences: resume reviewers and small career creators** | 8 | 0 to 100 | 0 to 4 | High variance. One creator or Topmate reviewer saying "I use this" outweighs a month of posts. Ambassador promo codes already measure each partner's users to "tailored" and "paid". |
| 4 | **Campus clubs and student ambassadors** | 8 | 10 to 80 | 0 to 2 | Placement and fest clubs control WhatsApp groups you can't join. January is a live job-hunt month for final-years. Unproven for a solo founder, so test 5 ambassadors and stop if nothing moves in 3 weeks. |
| 5 | **SEO and AEO follow-ups** | 6 | 20 to 40 (compounding) | 0 to 1 now, more later | Search is already the best organic source and growing. These are small jobs on pages that already rank, plus getting into the listicles AI answers cite. |
| 6 | **Free tools as the payload** | 0 extra | (counted in other rows) | (same) | Not a channel by itself. Every reply, post, partner and directory listing links to /ats-checker or /roast-my-cv, never to pricing or the home page. |
| 7 | **Directories and launch sites, batch submissions** | 6 | 15 to 50 | 0 to 1 | One-off chore with lasting value: links, "alternatives to" pages and AI-citation surfaces. Buyers rarely browse directories. |
| 8 | **LinkedIn** | 6 | 5 to 30 | 0 to 1 | Students and recruiters are both there, unlike your X audience. Untested for B2C users, so repurpose X posts rather than make new content. |
| 9 | **Telegram job-update channel admins** | 2 | 0 to 100 | 0 to 1 | Huge fresher reach and admins need content, but many channels are spammy and some sell posts. Only ask, never pay. |
| 10 | **X, reshaped** | 15 | 10 to 30 | 0 to 1 | The habit you have. Low direct payers, but replies on the right accounts are cheap, and it's where creators and journalists see you. |
| 11 | **Product Hunt, once, for Roast my CV** | 6 | 20 to 80 in a day | 0 to 1 | A badge, a backlink and a spike. Consumer products fit the maker crowd poorly. Do it after the reviews and listicles exist. |
| 12 | **Instagram Reels and YouTube Shorts** | 6 | 0 to 30 | 0 to 1 | It worked for AIApply and ResuMax only at volume with proven formats. Previous tries flopped. Keep it to screen recordings made from X posts until one format shows life. |
| 13 | **Show HN** | 0 | | | Resume tools score 1 to 5 points there. Skip. |

Total: about 83 hours, or about 2 hours 45 minutes a day across 30 days. That's over budget, so the calendar below trims X and Shorts first and keeps the top four rows intact.

### How to work each channel

**1. Personal email and calls.** Export signups from the admin panel. Write from your own inbox, plain text, one person at a time, using their first name and what they did ("you checked your resume against a job", "you made a resume but haven't added a job yet"). Ask one question: which job or role are they applying for. Offer to run the tailoring with them over a 15-minute Google Meet. Don't attach a discount in the first email. In the second email, a week later and only to people who tailored once, mention the launch offer and its end date. This is a relationship email to people who signed up for the service, so keep it personal and low-volume, and honour any "don't email me".

**2. Reddit.** Use one account under your own name, disclosed ("I built a free ATS checker, happy to run yours"). Target r/developersIndia, r/Btechtards, r/IndiaCareers, r/PlacementsPrep, r/resumesindia, r/resumes and r/EngineeringResumes, and check each sub's rules before linking anything. The reply is the product: give three specific fixes in text, as Shortlist's checker would. Link only when someone asks how, or when the free tool answers the question directly. Use free keyword alerts (F5Bot, or OctoSift from the earlier report) for "roast my resume", "ATS score", "resume review fresher". Post one "I made this" for Roast my CV in r/developersIndia, once, after two weeks of useful replies.

**3. Resume reviewers and creators.** Make a list of 20 small Indian career creators (5k to 100k followers, any field) and 20 Topmate resume reviewers. Offer each a free year of Basic through an ambassador code they own (`NEHA` style), so their audience gets a free month or the launch offer, and you can see in the admin panel how their users do. The pitch to reviewers: "you fix the resume once; Shortlist lets your client re-tailor it to each job without making things up." Never ask for a paid post. See the creators section below for names to start from.

**4. Campus clubs and ambassadors.** Write to placement committees, career and finance clubs, and marketing or entrepreneurship cells at 15 tier-2 and tier-3 colleges in all fields (commerce, BBA, MBA, engineering). Offer a free 30-minute online "make your resume pass an ATS" session using the ATS checker on volunteers' resumes, and give the club an ambassador code. Recruit up to 5 student ambassadors from people who already signed up and tailored (ask in the personal emails). Reward: a free year of Basic plus a short LinkedIn recommendation from you. Stop if fewer than 10 redemptions per code after 3 weeks.

**5. SEO and AEO.**
- Request indexing for the pages still waiting in context.md (7 docs pages, /privacy, /terms, /about, /roast-my-cv if not done).
- Check the Jake page click-through rate in Search Console against 0.2% (its title changed on 20 November).
- Email the authors of the listicles that AI answers cite: Internshala blog, Masai School, the dev.to "best free resume builder for freshers" author, FreshersHunt. Ask to be tested, not listed. Offer the deterministic ATS score and "no fake skills" as the angle.
- Claim Capterra India (Resume Checkers), AlternativeTo (as an alternative to the big builders) and SaaSHub, with the same one-line "Shortlist is" definition from /about everywhere.
- Skip llms.txt.

**6. Free tools as the payload.** Use `?ref=` tags on every link (`?ref=reddit`, `?ref=li`, `?ref=x`, `?ref=tg-<channel>`, `?ref=<code>`) so PostHog shows where each signup came from. If PostHog doesn't keep `ref` on the person record, note it in the "critical" section below and use landing URL instead.

**7. Directories.** Use [where-to-submit-your-startup](https://github.com/mmmmingos/where-to-submit-your-startup) filtered to free, and check its problem reports first. Prepare one asset folder: square logo, 3 to 5 phone and desktop screenshots, a one-line tagline, a 160-character description and a long one. Suggested order: Peerlist (Indian, professional audience), SaaSHub, AlternativeTo, Capterra India, Indie Hackers product page, Startup India profile, then Uneed, Microlaunch, Fazier, Launching Next, StartupBase, then the AI directories (There's An AI For That, Toolify, Futurepedia). Don't pay for faster queues.

**8. LinkedIn.** Post the same ideas as X, rewritten for a student reader, three times a week. Text posts with a before and after are a safe start; try one PDF carousel a week (a made-up resume, before and after tailoring). Comment on posts by Indian recruiters and campus creators about resumes. Never link in the post body; put it in the first comment.

**9. Telegram.** Find 10 fresher job-update channels. Message the admin once: a free ATS checker with no sign-up that their members can use before applying, with a `?ref=tg-<channel>` link. Don't pay. Drop any channel that asks for money or posts "guaranteed job" offers.

**10. X.** See the playbook below.

**11. Product Hunt.** Launch Roast my CV, not the whole product, in week 4. Have the asset folder, five honest reviews and a first comment ready. Tell your own users the day before (they're the only audience you have). Expect a spike, not buyers.

**12. Shorts and Reels.** Record the phone screen: a resume going through Roast my CV (made-up resume), and a before and after tailoring with the yellow highlights. 20 to 30 seconds, a text hook in the first frame, no face needed. Post the same file to Reels and Shorts. Two a week, and stop after 8 if none passes your median by 3x.

### Who to approach first

Subscriber and member counts were read live on 2026-12-18; view counts are approximate. None of these has been checked for sponsored segments or affiliate links. Start with the smaller ones; they answer DMs.

**YouTube creators already making ATS and fresher-resume videos (likeliest to mention a free tool)**

| Creator | Size | Fit |
|---|---|---|
| [Vivek Gupta](https://www.youtube.com/@vivekgupta3484) | 112K | "How to create an ATS-friendly resume for freshers in 2026", ~220K views; already reviews resume builders |
| [Shakra Shamim](https://www.youtube.com/@ShakraShamim) | 83K | ATS resume for freshers, ~739K views |
| [Resume Sector](https://www.youtube.com/@resumesector) | 21K | ATS resume in MS Word, ~728K views; small channel |
| [Growing Professional](https://www.youtube.com/@growingprofessional) | 103K | Resume for bank jobs, freshers; non-engineering |
| [Freshers GPT](https://www.youtube.com/@Freshersgpt) | 119K | Fresher resume guides |
| [Akber Shaikh](https://www.youtube.com/@MediocreKuchKar) | 134K | Resume format for freshers 2026, ~225K views |
| [The Technical Amit](https://www.youtube.com/@thetechnicalamit) | 42K | "ATS CV kaise banaye", Hindi |
| [LifeWidAbi](https://www.youtube.com/@lifewidabi) | 25K | Off-campus jobs and internships |
| [Ananta Chhajer](https://www.youtube.com/@ananta.chhajer) | 197K | MBA CVs; larger, non-engineering |

Larger and harder to reach, but the right non-engineering audiences: [Warikoo Careers](https://www.youtube.com/@warikoocareer) (BCom and BBA), [CATKing](https://www.youtube.com/@SumitCatking) (MBA), [Shweta Arora](https://www.youtube.com/@Shweta-Arora) (fresher resumes, 1M). Skip [Internshala](https://www.youtube.com/@InternshalaOfficial) as a partner; it's a competitor.

**Telegram fresher job channels (admin outreach only, never paid)**

[FoundTheJob](https://t.me/foundthejob) (112K), [FresherOffCampus](https://t.me/fresheroffcampus) (106K), [OffCampusJobs4u](https://t.me/offcampusjobs4u) (65K), [Jobs and Internships Updates](https://t.me/jobsandinternshipsupdates) (43K), [Freshersvoice](https://t.me/freshersvoice) (35K), [Freshersjobs24](https://t.me/freshersjobs24) (26K). [FreshersHunt](https://t.me/freshershunt) (274K) sells its own paid tier, so treat it as a listicle-outreach target rather than a partner.

**Discord** turned up no sizable Indian placement-prep server. Skip it.

**Reddit rules** couldn't be read by the agents (Reddit blocks automated reads), apart from r/developersIndia's. Read each sidebar yourself before day 2. Treat r/resumes as "no links without mod approval".

## The 30-day calendar

Every day has the same 75-minute base, then one main task of 30 to 45 minutes. Weekends are lighter.

**Daily base (75 minutes):**
- 25 min: Reddit, 2 to 3 useful replies in resume threads (alerts first, then the subs' "new").
- 20 min: X, 10 replies to student and career accounts, plus one post (drafts below).
- 15 min: personal emails to new signups from the last day, and replies to anyone who wrote back.
- 15 min: one partner message (creator, reviewer, club or admin), from a running list in a sheet.

### Week 1, 21 to 27 December: set up and work the users you already have

| Day | Date | Main task |
|---|---|---|
| 1 | Mon 21 Dec | Export all signups. Write the personal email template and send the first 25. Make a tracking sheet (channel, date, link, signups, tailored, paid). |
| 2 | Tue 22 Dec | Next 30 personal emails. Set up F5Bot alerts. Read the rules of the 7 target subreddits and note who allows links. |
| 3 | Wed 23 Dec | Next 30 emails. Build the directory asset folder (logo, screenshots, descriptions, `?ref=` links). |
| 4 | Thu 24 Dec | Next 30 emails. Directories: Peerlist, SaaSHub, AlternativeTo, Capterra India. |
| 5 | Fri 25 Dec | Last emails to past signups. Make 5 ambassador promo codes in admin for the first partners (no one assigned yet). |
| 6 | Sat 26 Dec | Light: Reddit and X only. Hold any calls people booked. |
| 7 | Sun 27 Dec | Review week 1: replies to emails, calls held, signups by `ref`. Write down the 3 most common objections heard. |

### Week 2, 28 December to 3 January: borrowed audiences

| Day | Date | Main task |
|---|---|---|
| 8 | Mon 28 Dec | Build the list of 20 creators and 20 Topmate resume reviewers (name, link, size, field). |
| 9 | Tue 29 Dec | Send the first 10 creator and reviewer messages, each personal, each with their own code offered. |
| 10 | Wed 30 Dec | Directories: Indie Hackers product, Startup India profile, Uneed, Microlaunch. Request indexing for the waiting pages. |
| 11 | Thu 31 Dec | Second email to people who tailored once: the launch offer and its end date, one line on what's in Basic. |
| 12 | Fri 1 Jan | Light: a "new year job hunt" X and LinkedIn post (draft 14). Reddit only. |
| 13 | Sat 2 Jan | Send the next 10 creator and reviewer messages. |
| 14 | Sun 3 Jan | Review week 2. Record the first Short (Roast my CV on Neha Kulkarni's resume). |

### Week 3, 4 to 10 January: campus and LinkedIn

| Day | Date | Main task |
|---|---|---|
| 15 | Mon 4 Jan | List 15 tier-2 and tier-3 colleges across fields, with the placement committee or club contact (college site, LinkedIn, Instagram bio). |
| 16 | Tue 5 Jan | Email or DM the first 8 clubs with the free ATS session offer. |
| 17 | Wed 6 Jan | Ask the users who tailored to be ambassadors (5 slots). First LinkedIn carousel (before and after tailoring). |
| 18 | Thu 7 Jan | Message 10 Telegram channel admins. Follow up with creators who didn't reply (once only). |
| 19 | Fri 8 Jan | Email the remaining 7 clubs. Listicle outreach: Internshala blog, Masai School. |
| 20 | Sat 9 Jan | Run any ATS session a club booked. Record the second Short (before and after tailoring). |
| 21 | Sun 10 Jan | Review week 3. Kill any channel with zero signups after its outreach is done. |

### Week 4, 11 to 19 January: launch day and decide

| Day | Date | Main task |
|---|---|---|
| 22 | Mon 11 Jan | Prepare Product Hunt: listing for Roast my CV, first comment, five honest reviews from users you've talked to. |
| 23 | Tue 12 Jan | Post "I made this" for Roast my CV in r/developersIndia (if the rules allow it then). Listicle outreach: dev.to author, FreshersHunt. |
| 24 | Wed 13 Jan | Directories: Fazier, Launching Next, StartupBase, There's An AI For That, Toolify. |
| 25 | Thu 14 Jan | Tell your users and partners about the Product Hunt day by email. |
| 26 | Fri 15 Jan | Product Hunt launch. Spend the day answering every comment there and on X. |
| 27 | Sat 16 Jan | Light: thank everyone who came. Reddit and X only. |
| 28 | Sun 17 Jan | Pull the numbers: signups, tailored and paid by `ref` and by promo code. |
| 29 | Mon 18 Jan | Pick the one or two channels that produced tailored users, and plan the next 30 days around them only. |
| 30 | Tue 19 Jan | Write it into context.md: what worked, what was dropped, and the next month's single focus. |

## X playbook

### Why the current posts aren't working

1. **Wrong audience.** Your followers are developers and founders. Your buyers are freshers and early-career people in every field, who don't follow indie-hacker accounts. Even a well-performing post lands on people who won't pay.
2. **Posts are about the product, not the reader.** Feature and build announcements get a fraction of the engagement of posts about a problem the reader has.
3. **No reply activity.** Under about 500 followers, your own posts reach almost no one who doesn't follow you; replies on bigger posts are how new people find you, and the ranking code weighs replies far above likes.
4. **Links in the post.** Link posts get the lowest engagement in Buffer's data, and a click away means no reply or dwell time for the ranking model.
5. **No reason to reply.** A post that ends in a statement gives the reader nothing to answer. A post that asks for their score, their field or their worst bullet does.

### Daily routine (35 minutes)

- **10 replies (20 min)** on accounts students follow: Indian career and placement creators, recruiters who post resume advice, CA, MBA, BBA and marketing-student accounts, off-campus job update accounts, and big posts about the job market. Reply within the first hour of their post when you can. Each reply adds one specific, useful point (a fix, a number, a counter-example). Never link in replies to strangers.
- **One original post (10 min).** Use the drafts below. Post at 8 to 10 pm IST when students are online, and test a morning slot for a week to compare.
- **Answer every reply to your own posts (5 min).** The 2023 code valued "author replies to a reply" above everything else, and it costs nothing.

Who to engage with: build a private X list of 30 to 50 accounts in your buyers' world (career creators in commerce, HR, finance and marketing as well as tech; college placement accounts; recruiters). Drop indie-hacker accounts from the daily reply set.

### Post formats that fit

1. **Myth with evidence**: a common resume belief, what's actually true, one thing to do.
2. **Teardown**: one bullet or section from a made-up resume, before and after, with the reason.
3. **Field-specific tip**: one tip for marketing, finance, HR, sales or ops freshers.
4. **Question that invites a reply**: "drop your field and I'll tell you the one line I'd change".
5. **Honest builder update, weekly at most**: real numbers, including zero, framed as what you learned about job seekers.

Every draft below uses only made-up people and examples. None promises interviews or jobs.

### 15 ready-to-post drafts

**1. ATS myth**

> The most repeated resume advice in India is "75% of resumes get rejected by ATS before a human sees them."
>
> That number traces back to a 2012 claim from a company selling resume-optimisation software, and nobody has published the data behind it since. In a small survey of 25 recruiters, 23 said their system doesn't auto-reject a resume for its formatting.
>
> What actually happens is duller. A recruiter searches the system for a few words from the job post, and reads what comes up. If your resume says "managed social handles" and the job says "social media marketing", you may not come up.
>
> So stop chasing a magic score. Read the job post, find the 5 words that describe the work, and check your resume uses those words wherever they are true for you.
>
> Not true for you? Leave them out. That's the part everyone skips.

**2. The fake-skills problem**

> Here's a thing nobody tells freshers using ChatGPT for their resume:
>
> Paste a job description and ask it to "tailor my resume", and it will often add skills you don't have. SQL. Power BI. "Stakeholder management". It sounds great until the interviewer asks you to explain your Power BI dashboard.
>
> In a 2026 Greenhouse survey, about half of US employers said they'd seen applicants claim skills they don't have. The writing isn't the problem. The claims that aren't real are.
>
> A simple rule: every line on your resume should be something you can talk about for two minutes. If AI writes a line you can't, delete it.
>
> I built my resume tool around that rule. It only uses what's already in your resume and flags anything it can't back up. But the rule works with any tool.

**3. One-line teardown**

> Bad resume line I see on almost every fresher resume:
>
> "Responsible for handling social media."
>
> Three problems. "Responsible for" says what you were supposed to do, not what you did. "Handling" means nothing. And there's no result.
>
> Better: "Posted 4 times a week on the college fest's Instagram, growing followers from 1,200 to 3,000 in two months."
>
> You don't need a big number. You need a real one. Even "from 300 to 450" beats "handled".
>
> Reply with your weakest resume line (change anything private) and I'll rewrite a few of them.

**4. Field tip: commerce and finance**

> If you're a BCom or BBA fresher applying for finance roles, your resume probably has a "Skills" section that says "MS Excel, Tally, Communication".
>
> Every other BCom resume says the same thing. It tells the reader nothing.
>
> Move the skills into what you did with them. "Reconciled 3 months of a family shop's sales in Excel and found ₹14,000 in missed entries" says Excel, accuracy and initiative in one line.
>
> No internship? Use college projects, a family business, a club's accounts, a case competition. Real and small beats impressive and vague.

**5. Field tip: HR**

> HR freshers: the job post says "recruitment coordination" and your resume says "member of placement committee".
>
> That's the same work, described in a way the recruiter won't search for.
>
> Rewrite it with what you did: "Coordinated interview slots for 6 companies and 140 students during campus placements." Now it matches the words in the job, and it's still completely true.
>
> Most fresher resumes aren't weak. They're written in college language instead of job language.

**6. Question for replies**

> Freshers in non-tech fields (marketing, finance, HR, sales, ops): what's the hardest part of your resume right now?
>
> a) No internship to show
> b) Don't know what to write in projects
> c) Too long, can't fit one page
> d) Not sure what the job wants
>
> Reply with the letter and your field. I'll answer the most common one with a real example in my next post.

**7. Same resume, different jobs**

> Most people send one resume to 100 jobs and wonder why nothing comes back.
>
> Here's what changes when you send the same experience to two different jobs. Made-up fresher, Neha, one internship at a D2C brand:
>
> For a marketing executive role: "Wrote and scheduled 40 Instagram posts; reels averaged 2x the brand's previous reach."
>
> For a business analyst role: "Tracked weekly reach and saves for 40 posts in Excel and showed the team which formats to drop."
>
> Same internship. Same facts. Different emphasis, matched to what each job asks for. Nothing invented.
>
> That's all tailoring is. It takes 10 minutes by hand, or about a minute with a tool.

**8. ATS score honesty**

> Someone on Reddit ran the same resume through 5 free ATS checkers and got scores from the 40s to the low 90s.
>
> That's the problem with many ATS scores. If an AI model makes up the score, it can give a different answer each time. And students already suspect some scores are kept low so you'll buy a template.
>
> When I built the checker on Shortlist, I made the score rule-based: the same resume gets the same score every time, and every point lost comes with the exact line to fix.
>
> Whatever checker you use, test it: upload the same resume twice. If the score moves, don't trust it.

**9. One page**

> "Should a fresher resume be one page?"
>
> Yes. Not because of a rule, but because a recruiter skims quickly before deciding whether to read on, and a second page is usually where the weak stuff lives.
>
> What to cut first, in order:
> School marks below Class XII, unless the job asks.
> "Hobbies" that aren't relevant.
> Course lists. Keep the 2 that match the job.
> A long objective. Replace it with nothing.
>
> What to never cut: anything with a result in it.

**10. Weekly builder update (honest numbers)**

> Numbers from my resume tool this month, because I learned something from them.
>
> Out of every 10 people who made a resume, only about 2 added the job they were applying for.
>
> So most people build a resume and send it everywhere unchanged. The single step that makes a resume fit the job is the one almost everyone skips.
>
> I moved the job to the first question instead of the last. It went from about 2 in 10 to about 3 in 10. Still low, so now I'm emailing people to ask why they skip it. [Add the real answers once you have them.]
>
> If you're job hunting: even 5 minutes adjusting your resume to the job post beats 50 more applications with the same one.

**11. Roast invitation**

> I built a page that roasts your resume. Not "AI feedback", an actual roast: mild or spicy, every joke tied to a real problem in your resume, and every joke comes with the fix.
>
> I ran a made-up fresher resume through it and it got roasted for [paste the real line it picked on].
>
> It's free, no sign-up, and the share card only shows your score and a label, never your resume.
>
> Post your roast card below. Worst line wins nothing except my sympathy.
>
> shortlist.co.in/roast-my-cv

**12. Cover letters**

> Unpopular opinion: most freshers should still write a short cover letter when the form allows one.
>
> Not the 400-word "I am writing to express my keen interest" letter. Three short paragraphs:
>
> 1. Which role, and one sentence on why this one.
> 2. Two things from your resume that match what the job asks, with a number each.
> 3. One line to close.
>
> That's 120 words. It shows you read the job post, which most applicants didn't.
>
> And the same rule as your resume: if the letter claims something you can't talk about, cut it.

**13. Gap year and career change**

> If you have a gap on your resume (prep for exams, family, health, a failed startup), don't hide it with vague dates.
>
> Recruiters notice "2023 to 2025" with nothing under it far more than they mind a gap that's explained.
>
> One line is enough: "2024: Prepared for CAT and completed a Google Data Analytics certificate." Or "2023 to 2024: Family responsibilities; freelanced on 3 small design projects."
>
> A gap with one honest line reads as normal. A gap with nothing reads as a question.

**14. New year job hunt**

> If you're starting a job search this January, do these three things before you apply anywhere:
>
> 1. Pick 2 job titles, not 10. "Marketing executive" and "content associate", not "anything in marketing".
> 2. Read 10 job posts for those titles and write down the words that repeat. That's your keyword list.
> 3. Make one resume for each title using those words where they're true for you.
>
> Then apply. Two focused resumes beat one generic resume sent 200 times.
>
> If you want a quick check first, my ATS checker is free and doesn't need a sign-up.

**15. Why I'm building this**

> I'm building a resume tool for freshers in every field, not just engineers, and one thing surprised me.
>
> I expected people to want AI that writes better. What I keep reading in resume threads is different: will my resume get read, and is anything on it going to embarrass me in the interview?
>
> So the tool does less than ChatGPT on purpose. It won't add skills you don't have. It shows every change it makes, and you keep only what you agree with. The ATS score gives the same answer every time.
>
> If you're a fresher in marketing, finance, HR, sales or ops, I'd like to hear what's hard about your job search right now. Replies are open, and I read all of them.

Use one per day, in any order. Drafts 11 and 14 carry a link; for the rest, put shortlist.co.in in your first reply only if someone asks. Mix in your own reactions to the day's job-market news on the days the drafts run out.

## Content strategy

### Pillars

1. **Resume truth**: myths and what's actually true (ATS, one page, scores, photos, CGPA). Builds trust; a fit for "won't add what you don't have".
2. **Show the fix**: before and after on made-up resumes from every field. The product's highlight view is the visual.
3. **Field playbooks**: one field at a time (BCom finance, BBA marketing, HR, sales, ops, data, design), so non-engineers see themselves.
4. **Honest builder notes**: at most once a week, what users struggle with. Keeps the founders who follow you interested, without making the feed about them.

### Formats per platform

| Platform | Format | Cadence | Notes |
|---|---|---|---|
| X | Single long text post; image only for before and after | Daily | Replies matter more than posts. |
| LinkedIn | Text post with a before and after; one PDF carousel a week | 3 a week | Rewrite, don't paste. Link in the first comment. |
| Instagram Reels | 20 to 30 second phone screen recording, text hook on frame 1 | 2 a week | Same file as Shorts. No face needed. |
| YouTube Shorts | Same as Reels | 2 a week | YouTube is cited in AI answers on Google surfaces, so put a real description and title on each. |

Making a Short: record the phone with the made-up resume, crop to 9:16, add a text hook and 2 to 3 captions, no music needed. The `reel-animated-explainer` and `saas-product-demo-video` skills can help later, but don't build a pipeline before a format works.

### 10 content ideas with hooks

| # | Idea | Hook | Best format |
|---|---|---|---|
| 1 | Before and after tailoring for one made-up marketing fresher, yellow highlights showing each change | "Same resume, same facts. Watch what changes when it's matched to the job." | Reel or Short, LinkedIn carousel |
| 2 | ATS score fix: a made-up BCom resume scores low; fix 3 things on screen; score goes up | "Three changes. No new skills added. Watch the score." | Short, X image post |
| 3 | Roast my CV, spicy mode, on a deliberately bad made-up resume | "I asked an AI to roast this resume. It was not kind." | Reel or Short |
| 4 | Template pick by field: finance vs design vs software, same person | "Your resume layout should change with your field. Here's why." | LinkedIn carousel |
| 5 | The fake-skills test: ChatGPT adds Power BI the person never used; Shortlist flags it | "Your AI resume just lied for you. Here's how to catch it." | Short, X post (draft 2) |
| 6 | One weak bullet rewritten three ways, picked by the job post | "This bullet appears on 1 in 3 fresher resumes. Let's fix it." | X post, LinkedIn text |
| 7 | 75% ATS myth explained in 30 seconds | "That '75% of resumes are rejected by robots' stat? It's from 2012, and nobody showed the data." | Short, X post (draft 1) |
| 8 | Resume for a gap year, CAT drop, or career switch | "You have a gap year. Here's the one line that fixes it." | X post (draft 13), LinkedIn |
| 9 | Cover letter in 120 words from a tailored resume | "Most cover letters are 400 words of nothing. Here's 120 that work." | LinkedIn, Short |
| 10 | Viewers' roast cards, with permission and only the share card | "You sent me your roast cards. Here are the worst lines, and the fixes." | Reel, X post |

## Turning free users into paid

What already exists: a 50% launch offer on both plans with an end date shown on the cards, billing page and upgrade card; an upgrade card in the AI panel when tailoring runs out; "See plans for unlimited PDFs" in the download menu; admin promo codes (promo and ambassador kinds) that grant a plan for some months and report each code's redemptions, resumes made, tailored and paid; the job-first onboarding from PR #53; and outbound email through `backend/src/lib/email.ts`, used today only for refunds and reports.

**Messaging.**
- Lead with the one thing ChatGPT won't do by default: "It won't add skills you don't have. Every change is shown, and you keep only what you agree with." Use it in emails, posts and replies, in plain words, never "grounded AI".
- For India, compare against what people already pay: with the launch offer, Basic is about the price of one Topmate resume review, and covers every job you apply to that month. Say "about ₹500" only if that's what the card shows; Dodo charges in USD, so a bank may add conversion charges.
- Say what happens at the paywall before it arrives. Free gives one tailored resume; a person who tailors once should know that the second one needs Basic, and why that's worth it during an active job search.
- Never promise results. "Matched to the job" and "nothing made up", not "get shortlisted".

**Timing.**
- The moment to ask is right after someone sees their first tailored diff, not at sign-up. The personal emails should go out the day after a first tailoring, asking how the application went, and mention the offer only in the follow-up.
- Use the launch offer's end date as the one deadline, and say it once in each email, not as a countdown.
- In my reading, January is a heavy job-search month for final-years and switchers (off-campus hiring and summer internships), so the offer email should go before the offer ends, not after.

**Nudges using what exists.**
- Personal email sequence, by hand: day 1 "which job are you applying for?"; day 3 (if no job added) "send me the job link and I'll tailor it with you"; day 1 after a first tailoring "how did it go?"; day 7 the launch offer.
- Use promo codes to learn, not to give the product away: a one-month Basic code for the 5 most engaged users and for ambassadors, then see in the admin panel whether any pay after the month ends. If they don't, that's the price or the value, and you've learned it for free.
- Ask everyone who didn't pay, in one line, what would have made them pay. Put the answers in the tracking sheet.

## Critical product changes (short list, not part of this plan)

These are outside the "no new features" rule, but the plan works less well without them:

1. **A rupee, one-time, UPI-payable job-hunt pass for India** (the earlier report suggests ₹499 for 30 days). Most visitors are in India, and the Indian evidence points at one-time rupee prices. First check whether Dodo can take INR over UPI; the Razorpay provider is still in the codebase as a fallback.
2. **Email sign-in.** Google and GitHub only is a developer's sign-in; many commerce and arts students won't use either on a shared phone.
3. **Signup source captured on the user** (`ref` or UTM stored at sign-up, shown in admin). Without it, the channel ranking above can't be checked.
4. **Automatic versions of the personal emails** once you've sent 50 by hand and know which ones get replies. Not before.

## Metrics to watch every week

Check every Sunday, in one row of the tracking sheet:

| Metric | Where | Target by day 30 |
|---|---|---|
| Signups, by `ref` and landing page | PostHog | Back above 72 a month |
| Resume makers who add a job | PostHog funnel | At least 50% (31% in November) |
| Users who tailored at least once | Admin, PostHog | 25 in the month |
| Upgrade card or "See plans" views, then checkouts started | PostHog | Know the number; any checkout is a lead to email |
| Real paid users | Admin overview | 3 to 5 |
| Personal emails sent, replies, calls held | Tracking sheet | 150 sent, 20 replies, 5 calls |
| Partner codes: redemptions, tailored, paid | Admin promo codes | At least one partner with 10+ redemptions |
| Reddit replies posted, and visits with `ref=reddit` | Tracking sheet, PostHog | 50 replies |
| Google clicks a day, impressions, indexed pages | Search Console | Clicks above 5 a day |
| AI assistant referrals | PostHog referrers | Any growth from near zero |

The one number that matters: tailored users. Payers come from people who tailored; channels that don't produce them get dropped.

## What not to do

- Don't pay for promotion: no Telegram post purchases, Product Hunt upvote services, directory fast tracks or paid creator posts.
- Don't post links in subreddits that ban them, run several accounts, or ask friends to upvote. One ban in r/developersIndia costs more than any single post earns.
- Don't scrape LinkedIn, or bulk-message students or WhatsApp groups. India's DPDP rules need specific consent, and it would hurt the brand with exactly the people you want.
- Don't build features to fix distribution. The four items in the critical list are the only exceptions, and none are needed for this month's plan to start.
- Don't run X threads or post mostly about building. Single long posts, written for job seekers.
- Don't claim job outcomes, name real employers or use real people's resumes. Every example is made up and labelled as such.
- Don't measure success by likes or followers. Count tailored users and payers by source.
- Don't change prices or the offer mid-month without writing down why; otherwise you can't tell what worked.

## Sources used for tactics

- GitHub: [where-to-submit-your-startup](https://github.com/mmmmingos/where-to-submit-your-startup), [Awesome-Startup-Launch](https://github.com/avinash201199/Awesome-Startup-Launch), [product-hunt-alternatives](https://github.com/best-directories/product-hunt-alternatives), [Gingiris product-hunt-launch-guide](https://github.com/Gingiris-1031/product-hunt-launch-guide), [xai-org/x-algorithm](https://github.com/xai-org/x-algorithm), [twitter/the-algorithm-ml](https://github.com/twitter/the-algorithm-ml), and from the earlier report [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) and [Octosift/OctoSift](https://github.com/Octosift/OctoSift). The high-star "awesome-marketing" and "awesome-growth-hacking" lists were checked and found to be stale link dumps with little that fits.
- Research and studies: [Buffer, X Premium reach](https://buffer.com/resources/x-premium-review/), [Semrush, most-cited domains in AI](https://www.semrush.com/blog/most-cited-domains-ai/), [Search Engine Land on Peec AI](https://searchengineland.com/ai-search-engines-cite-reddit-youtube-and-linkedin-most-study-473138), [SE Ranking on llms.txt](https://seranking.com/blog/llms-txt/).
- Case studies and threads: linked inline above.
