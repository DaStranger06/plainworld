---
title: "How the internet works, explained in plain words"
seoTitle: "How the internet works, in plain words"
illustration: globe-network
description: "What happens when you open a website: packets, IP addresses, routers, DNS, undersea cables and HTTPS, explained step by step for complete beginners."
gist:
  - "Data travels in small packets."
  - "DNS turns names into number addresses."
  - "Most of it runs through cables under the sea."
pubDate: 2026-12-08
category: tech-and-coding
tags: ["Internet", "Networking", "Computers"]
level: Beginner
timeToLearn: "15 minutes"
youWillLearn:
  - "The difference between the internet and the web"
  - "How data travels in small packets"
  - "What IP addresses and DNS do"
  - "The physical cables that carry the internet across oceans"
  - "What happens, step by step, when you open a web page"
sources:
  - title: "Internet protocol suite"
    publisher: "Wikipedia"
    url: "https://en.wikipedia.org/wiki/Internet_protocol_suite"
  - title: "Domain Name System"
    publisher: "Wikipedia"
    url: "https://en.wikipedia.org/wiki/Domain_Name_System"
  - title: "Submarine Cable Map"
    publisher: "TeleGeography"
    url: "https://www.submarinecablemap.com/"
related: ["how-encryption-works", "start-coding-from-zero"]
quiz:
  - q: "What does DNS do?"
    options: ["Encrypts your connection", "Turns names like wikipedia.org into IP addresses", "Speeds up Wi-Fi"]
    answer: 1
    why: "DNS is the internet's phone book: it translates names people remember into the numbers computers use."
  - q: "How does most data travel between continents?"
    options: ["Undersea fibre-optic cables", "Satellites", "Radio towers"]
    answer: 0
    why: "More than 500 undersea cables carry the vast majority of international traffic."
  - q: "Are the internet and the World Wide Web the same thing?"
    options: ["Yes, two names for one thing", "No, the internet runs on the web", "No, the web is one service that runs on the internet"]
    answer: 2
    why: "The internet is the network. The web is pages and links on top of it, like email and video calls are."
  - q: "When you send a photo, how does it travel?"
    options: ["Chopped into small packets that can take different routes", "In one piece, along one fixed path", "As a single radio signal"]
    answer: 0
    why: "Packet switching means no single broken path can take the whole network down."
---

The internet feels like a cloud, but it is a very physical thing: billions of devices joined by copper, fibre-optic glass and radio waves, all following the same set of rules. Once you know those rules, a lot of tech news suddenly makes sense.

## Internet versus web

People use the words as if they mean the same thing. They don't.

- The **internet** is the network itself: the cables, the routers and the rules for moving data between machines.
- The **World Wide Web** is one service that runs on top of it: pages and links that you open in a browser. Tim Berners-Lee invented it in 1989.

Email, video calls, online games and app traffic also use the internet without being "the web".

## Everything travels in packets

When you send a photo, it is not sent in one piece. It is chopped into thousands of small chunks called **packets**. Each packet carries a label with where it came from, where it is going and its place in the sequence.

Packets can take different routes and arrive out of order. The receiving computer puts them back together. If one goes missing, it asks for it again. This design, called *packet switching*, means there is no single path that can break the whole network.

The rules for this are two protocols that work together, usually written as **TCP/IP**:

- **IP (Internet Protocol)** handles addressing: getting each packet to the right machine.
- **TCP (Transmission Control Protocol)** handles reliability: numbering packets, checking they all arrived and resending lost ones.

Some live services, like video calls, use a faster, looser protocol called UDP, because a late packet is useless anyway.

## Addresses: IP numbers

Every device on the internet needs an **IP address**, like a postal address. The older format, IPv4, looks like `93.184.215.14` and allows about 4.3 billion addresses, which the world ran out of. The newer IPv6 format looks like `2606:2800:21f:cb07:6820:80da:af6b:8b2c` and has enough addresses for practically every grain of sand on Earth.

Your home router usually has one public address and gives your devices private addresses behind it.

## Routers: the post offices

A **router** looks at a packet's destination address and sends it one step closer. Your packet might pass through 10 to 20 routers on its way across the world, each one making a quick decision about the next hop. Big networks agree to carry each other's traffic and announce which addresses they can reach, so the routers always have a rough map.

## DNS: the internet's phone book

Humans remember names like `wikipedia.org`. Computers need numbers. The **Domain Name System (DNS)** translates one into the other.

When you type a web address, your device asks a DNS server, "What is the IP address for this name?" If that server does not know, it asks others in a chain, from the root of the system down to the servers responsible for that particular domain. The answer is remembered (cached) for a while so the next lookup is instant.

When DNS breaks, websites look "down" even though they are running fine. Several big outages in recent years were DNS problems.

## The physical internet: cables under the sea

Wi-Fi and mobile data only cover the last few metres or kilometres. After that, your data travels through cables. Between continents, almost all of it moves through **undersea fibre-optic cables**, each about as thick as a garden hose, lying on the ocean floor. Light pulses carry the data at about two-thirds the speed of light in a vacuum.

There are more than 500 of these cables worldwide. You can explore them on TeleGeography's free [Submarine Cable Map](https://www.submarinecablemap.com/). Satellites help in remote places, but cables carry the vast majority of international traffic. That is why a ship's anchor cutting a cable can be front-page news.

## Step by step: opening a web page

Here is what happens in the second after you press Enter:

1. **DNS lookup.** Your device finds the site's IP address.
2. **Connection.** Your device opens a TCP connection with that server.
3. **Security.** If the address starts with `https://`, your browser and the server run a handshake to set up encryption. See [how encryption works](/basics/how-encryption-works/).
4. **Request.** Your browser sends an HTTP request: "Please send me the page at this address."
5. **Response.** The server sends back the page's HTML (its structure), plus links to other files: styles (CSS), scripts (JavaScript) and images.
6. **Rendering.** Your browser fetches those extra files, often from servers near you run by a **content delivery network (CDN)**, and draws the page on your screen.

All of this usually takes less than a second.

## Who runs the internet?

No single organisation. Thousands of independent networks connect by agreement. A few groups coordinate the shared parts:

- **ICANN** coordinates domain names and the top of the IP address system.
- **The IETF** (Internet Engineering Task Force) publishes the technical standards, open to anyone.
- **Internet service providers** (ISPs) connect homes and businesses.

Governments can still control access within their borders, which is why the internet can look different from country to country.

## Try it yourself

- On Windows, open Command Prompt and type `tracert wikipedia.org`. On a Mac or Linux, open Terminal and type `traceroute wikipedia.org`. You will see each router your packets pass through.
- Type `nslookup wikipedia.org` to do a DNS lookup yourself.

## Key words to remember

- **Packet**: a small chunk of data with an address label.
- **IP address**: a device's address on the network.
- **Router**: a device that forwards packets towards their destination.
- **DNS**: the system that turns names into IP addresses.
- **HTTP/HTTPS**: the language browsers and web servers use; the S means encrypted.
