---
title: "Hackers used company accounting software to send fake bank transfers in China"
seoTitle: "China payment hack: how accounting software sent fake transfers"
illustration: ledger-leak
description: "More than 50 Chinese payment firms were reportedly hit on Christmas Eve. The way in was the software that pays the bills. How it worked and what any firm can copy."
pubDate: 2026-12-28T05:18:00Z
category: technology
tags: ["Cybersecurity", "China", "AI", "Banking", "Payments", "Kingdee", "Yonyou"]
region: China
takeaways:
  - "Chinese news outlet Caixin reports that hackers using AI tools went after accounts at more than 50 payment firms, most recently on 24 December."
  - "They broke into the companies' own business software and made it send transfer orders to the bank. The banks' main systems were not the way in."
  - "At least one company lost several million yuan. No total has been published."
  - "The claim that AI was used comes from unnamed industry sources, and nobody has published technical proof."
  - "Software maker Kingdee told customers to add a second approval, use lists of approved payees and limit payments."
sources:
  - title: "More than 50 Chinese payment firms targeted by hackers using AI tools"
    publisher: "SiliconANGLE"
    url: "https://siliconangle.com/2026/12/27/more-than-50-chinese-payment-firms-targeted-by-hackers-using-ai-tools/"
    date: 2026-12-27
  - title: "AI-powered hack hits over 50 Chinese payment firms, Caixin reports"
    publisher: "Reuters via Business Recorder"
    url: "https://www.brecorder.com/news/40455486/ai-powered-hack-hits-over-50-chinese-payment-firms-caixin-reports"
    date: 2026-12-27
  - title: "AI hacks target Chinese corporate payment links to banks, causing millions in losses: report"
    publisher: "South China Morning Post"
    url: "https://www.scmp.com/tech/tech-trends/article/3379453/ai-hacks-target-chinese-corporate-payment-links-banks-causing-millions-losses-report"
    date: 2026-12-27
  - title: "China's Kingdee tells users to unplug its software from banks after reported AI heist"
    publisher: "MACCUS"
    url: "https://maccus.fr/en/kingdee-bank-link"
    date: 2026-12-27
  - title: "China payment AI hack goes through corporate accounting software"
    publisher: "Pebblous"
    url: "https://blog.pebblous.ai/blog/china-payment-erp-ai-hack-caixin/en/"
    date: 2026-12-27
basics: ["spot-phishing-scams", "strong-passwords-and-two-factor", "how-generative-ai-works"]
---

On Christmas Eve, computers at a number of Chinese companies told their banks to move money. Nobody at the companies had asked them to.

The Chinese news outlet Caixin reports that hackers using AI tools went after accounts linked to **more than 50 payment firms**. At least one company lost several million yuan. One million yuan is somewhere over 100,000 US dollars.

The method is the part to understand, because it could work in many countries.

## The bank link was built to need no login

Big companies do not type each payment into a banking website. They run software that handles orders, wages and bills. It is called **ERP**, short for enterprise resource planning.

Many firms connect that software straight to their bank. In China this is known as a **bank-enterprise direct connection**. The software sends a payment order, and the bank carries it out. No person has to log in to online banking.

That saves hours of work. It also means the bank trusts whatever the software says.

1. The attackers found weak spots in the companies' own systems.
2. They changed the software's code.
3. The changed software sent transfer orders down the trusted link.
4. To the bank, the orders looked normal.

So the weak point was on the customer's side. The banks' core systems were not how the attackers got in, according to a Chinese business newspaper cited by MACCUS.

## Several things are still unclear

| Claim | How solid is it? |
| --- | --- |
| Payment firms were attacked on 24 December | Reported by Caixin, repeated by Reuters and others |
| One company lost several million yuan | From Caixin's unnamed sources |
| More than 50 firms were hit | Outlets differ. Some say breached, some say only targeted |
| The attackers used AI | From the same sources. No technical proof is public |
| Kingdee or Yonyou software has a flaw | Not shown |

Most of the affected companies were reported to use software from **Kingdee** or **Yonyou**, two of China's big suppliers. That does not show their products are at fault. Reuters could not reach either company.

One newspaper linked some of the cases to a flaw in Microsoft's .NET software that was fixed on 8 December. If that is right, an update would have closed the door.

No group has been named.

## AI speeds up the slow part of a break-in

Caixin calls this the first reported case in mainland China since a wave of AI-assisted attacks on financial firms began in late September. Seven South Korean financial institutions were breached around then. Firms in Europe, the US, Japan and Australia have been targets too.

The security company CrowdStrike says it tracked **42** AI-assisted break-ins in September and **457** in November. That is one company's count, and part of the rise may come from getting better at spotting them.

Breaking in takes patient searching: reading code, testing doors, trying again. AI tools can do that quickly and through the night. Our guide to [how generative AI works](/basics/how-generative-ai-works/) explains what these systems do well and where they slip.

## The fixes are old and simple

Kingdee sent its customers a warning on 25 December. Its advice would make sense in any country:

- **Two people approve.** Ask the bank for a second check before money leaves.
- **A list of approved payees.** Money can go only to accounts already on it.
- **Limits.** Cap the size and number of payments.
- **Hours.** Switch the link off at night, at weekends and on holidays. This attack came on a holiday eve in much of the world.
- **Alerts to two people** for each payment, one of them the head of finance.
- **Turn the link off** if you are unsure, and pay by hand for a while.

None of these stops a break-in. They stop a break-in from turning into a payment.

## What this means if you do not run a company

Your own bank account was not the target here. Nothing in the reports says personal accounts were touched.

The same idea protects you, though. **Any system that can move money should need a second check.** Turn on payment alerts in your bank's app. Set a transfer limit you can live with. Our guide to [strong passwords and two-factor login](/basics/strong-passwords-and-two-factor/) covers the second check for your accounts, and our [phishing guide](/basics/spot-phishing-scams/) covers messages that try to talk you out of it.

If you work in an office that pays bills, ask one question this week: "Could our software send money without a person saying yes?"

## What to watch next

- **Another wave.** A payment industry source told Caixin that its team expected one that same weekend.
- **Technical findings.** They would settle whether AI was used, and how.
- **The rule makers.** Chinese financial regulators warned institutions on 25 December to strengthen their defences.
