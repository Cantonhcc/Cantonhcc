# X makalesi: metin ve medya yerleşimi

Köşeli parantez içindeki satırlar sana nottur, makaleye yazılmaz. Dosya adları zip paketindeki numaralı adlardır; numara sırasıyla eklersen makale tamamlanır. X makalede videoyu kabul etmezse `gorsel-halleri` klasöründeki aynı numaralı görseli koy.

---

[KAPAK GÖRSELİ: 01-cover.png]

[BAŞLIK]
I built a tiny moon to fact-check Canton

[METİN]

Everyone has a Canton thread. Wall Street's chain, $9T a month, 60 super validators. You know the lines.

I wanted to know which of those lines survive if you actually open the docs. So I went through them: the docs, the governance proposals, the MainNet config file, the Foundation's own reports.

Then I did the unreasonable thing and turned it into a game.

Lunar Ledger is a pixel moon with 8 small museums on it. You land, walk around (or grab the moonboard, it's faster) and each building explains one piece of Canton. 18 short films, a quiz, a voting simulator, and a source under every claim.

Play it: https://lunar-ledger-neon.vercel.app

No wallet, no signup. It runs in the browser.

[VİDEO: 02-trailer.mp4]

Below is what I found. tl;dr is in the headings.

[ALT BAŞLIK]
1. It's not one chain

Most chains are one ledger that every node copies. Canton isn't. Each institution keeps its own contracts on its own node. The only shared part is a service that puts encrypted messages in order.

The docs say it in one line: "Canton separates coordination from storage."

So there is no global state you can go and look at. That single design choice explains almost everything else about the network, the good and the bad.

[VİDEO: 03-chain.mp4]

[ALT BAŞLIK]
2. Private, but read the small print

Canton doesn't use ZK. The docs are blunt about it: "Canton does not use zero-knowledge proofs." Privacy comes from not sending your data to anyone who isn't part of the deal.

Here's the bit most explainers skip. The operators who order the messages can't read your trade. But the same docs say they do see "recipient lists and message sizes".

Sealed letter, readable envelope.

And the validator that hosts you sees all of it. Direct quote: "Your hosting validator sees all your data."

Not a dunk. Just know what you're buying.

[VİDEO: 04-envelope.mp4]
[GÖRSEL: 05-casefile.png]

[ALT BAŞLIK]
3. "60 Super Validators" is 13 votes

Headlines say 50 or 60 Super Validators. The MainNet config file lists 13 node identities, run by 11 organisations. One vote per node. 9 of 13 passes a proposal.

Most of the famous names are hosted on somebody else's node.

[VİDEO: 06-votes.mp4]
[GÖRSEL: 07-votes-game.png]

[ALT BAŞLIK]
4. Ghost weight

Each node also carries reward weight. I added it up from the public file.

One node holds 46.2% of all weight, on behalf of 52 entries.

40.7% of all weight sits in entries the file itself labels "ghost" or "escrow".

That's weight promised to big names against milestones they haven't hit yet. For DTCC, Visa, a16z and Nomura the proposals say the milestones were "agreed privately".

These are my own sums. The inputs are in the game, so you can redo the math and tell me if I'm off.

[VİDEO: 08-ghosts.mp4]
[GÖRSEL: 09-weights.png]

[ALT BAŞLIK]
5. Follow the money

5% of new Canton Coin goes to a Development Fund. Its first report, from August 2026, lists every project that got paid. I summed it by recipient.

62.2M CC paid out. 57.3M of that, about 92%, went to Digital Asset.

Fair context: most of it pays for maintaining the core software they wrote. And the report itself says the goal is a network "less dependent on any single contributor". The first payments show how far that has to go.

[VİDEO: 10-jars.mp4]

[ALT BAŞLIK]
6. Announced is not live

This is the one that matters if you trade headlines.

Live: Broadridge's repo platform (built on Canton tech), the DTCC tokenization service (one month old), USDCx.

Pilot: HSBC's tokenised deposits, the Uber treasury test.

Announced only: JPM's deposit token on Canton. As of 26 November I found no report that it has actually been issued.

And the trillions. "$9T a month" is a flow, mostly repo that rolls over every day. It is not money sitting on the network. River, not lake.

There's a mini game for this in the Harbor. Sort 8 real headlines onto the right shelf. Harder than it sounds.

[VİDEO: 11-tub.mp4]
[GÖRSEL: 12-headlines-game.png]

[ALT BAŞLIK]
7. The tokenomics patch notes

No presale, no founder pool. True. Also no hard cap, which CT gets wrong all the time.

The fun part is the changelog. Early on, validators got paid just for being online. One proposal counted roughly 709k CC a month each, back when there were 225 of them. That reward went to zero on 30 April 2026. App rewards got capped at $1.50 per transaction because, quoting the proposal, apps "may optimize for reward farming".

Governance has been patching the reward meta since 2025. I respect that they write it down.

[VİDEO: 13-furnace.mp4]
[VİDEO: 14-patches.mp4]

[ALT BAŞLIK]
What I couldn't verify

Prices, burn totals and volumes come from third parties and move every day, so I mostly left them out. Private activity can't be measured from outside, that's the design. Anything I only know from press coverage is marked "reported" in the game.

If I got something wrong, tell me and I'll fix it. That's the whole point of putting sources under everything.

[ALT BAŞLIK]
Go play

https://lunar-ledger-neon.vercel.app

Written version with every source: https://lunar-ledger-neon.vercel.app/field-notes.html

Find all 16 starlight shards and post your certificate. I want to see who gets 12/12 on the myth quiz.

[GÖRSEL: 15-moon.png]

Disclosure: I hold Canton Coin. No sponsorship or paid relationship with the Canton Foundation, Digital Asset or any project on Canton. All pixel art and sound in the game are generated by code, no stock images.

@CantonFdn @CantonNetwork #CantonResearchNov26

---

# Makaleyi paylaşırken atılacak gönderi

I built a pixel moon to fact-check Canton.

8 museums, 18 short films, a source under every claim.

What's in it: why "60 Super Validators" is 13 votes, the 40.7% ghost weight, where 92% of the first Dev Fund payments went, and what is actually live vs just announced.

Play: https://lunar-ledger-neon.vercel.app

@CantonFdn #CantonResearchNov26

[Bu gönderiye 02-trailer.mp4 videosunu ekle.]
