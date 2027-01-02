# BUG-002: Imported questions with wrong answer keys or wrong facts

| Field       | Value                                                                                                                                                                             |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Severity    | High (a player who knows the answer is marked wrong)                                                                                                                              |
| Priority    | P2                                                                                                                                                                                |
| Status      | Fixed (records quarantined; corrected versions not written yet)                                                                                                                   |
| Component   | Content (`content/questions/music.jsonl.gz`, imported OpenTriviaQA records)                                                                                                       |
| Environment | Content as of 2026-12-31, all languages                                                                                                                                           |
| Found by    | Translators, independent reviews and fact checks of the Ukrainian translations (`content/review/translations/music-001.json`) and of the titles (`content/titles/decisions.json`) |

## Steps to reproduce

1. Start a Music round in English or Polish until one of the records below comes up (or look
   them up by id in `content/questions/music.jsonl.gz`).
2. Answer with the historically correct option.

## Expected result

The correct option is accepted, and the prompt states only true facts.

## Actual result

| Record                      | Problem                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `OPEN-20a34e92d3bbe62c716f` | Keyed "Ritchie Valens"; Waylon Jennings gave his seat to The Big Bopper (o2 and o4 are the same person) |
| `OPEN-27048a16a368e95b7adc` | "… is not a song by Green Day" keyed True; it is a Green Day song                                       |
| `OPEN-00a6c98e374d079b59e7` | "Dishonorably discharged" keyed True; Jerry Garcia is reported to have had a general discharge          |
| `OPEN-01a1f369f1d60e383f2b` | Prompt says Axl Rose was born William Bailey; he was born William Bruce Rose Jr.                        |
| `OPEN-0d9e7e3c5824226e9cbc` | Prompt calls Pilot a U.S. group; the band was Scottish                                                  |
| `OPEN-51380e3359db0103e94b` | Says "Man Beast" is from 1951 (it is from 1956) and keys "No" although Rock Madison starred in it       |
| `OPEN-2c81ef9c96e0c77614a0` | Says Orhan Pamuk won the Nobel Prize for "Snow"; it was for his work as a whole                         |

### Found in the music-002 batch (2026-12-31)

Flagged by a translator or reviewer and confirmed by an independent fact check with sources
(`/content/review/project_quarantine.jsonl` keeps each piece of evidence):

| Record                      | Problem                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `OPEN-07704d5c4c93fa935c1e` | Two right answers: What movie features a hit song by Bryan Adams?…                                |
| `OPEN-2b58277b821177ffb52f` | False fact in the prompt: The song "Gypsies, Tramps and Thieves" was the first ever #1 U.S. hit … |
| `OPEN-009ebb1ff1cd4cb41edb` | Wrong answer key: Who wrote the libretto for the opera "Aida"?…                                   |
| `OPEN-04311dff1ff901ecece8` | Two right answers: What made Wilbur Sweatman, a New York-based jazz musician, famous in j…        |
| `OPEN-066aa3c708083ea42370` | False fact in the prompt: Which famous American wrote the song "A Hard Rain's A-Gonna Fall" at t… |
| `OPEN-06d0f04a1c96c42632dc` | Wrong answer key: Who was the first woman to rule a nation in recorded history?…                  |
| `OPEN-0e5f25607797f1901c73` | False fact in the prompt: Which band's single "Heart and Soul" reached number four on the U.S. c… |
| `OPEN-27bc97e35bffa4b52fa1` | Wrong answer key: Which country singer originally recorded the song "Picture" with Kid R…         |
| `OPEN-28f00ac1bb5e33d374e1` | False fact in the prompt: Which song was ranked number one in the December 9, 2004, Rolling Ston… |
| `OPEN-2cfc5f605cb79e82a8cd` | False fact in the prompt: Which country artist made his debut in 1981 with the album "Unwound" a… |
| `OPEN-2d05141e7dd2267a976f` | Wrong answer key: Was "Headquarters" the first album released by The Monkees in which th…         |
| `OPEN-2d644dde491f9588cc56` | False fact in the prompt: Which band released "Whatcha Gonna Do?" in 1976, a single from their a… |
| `OPEN-2fea0f41cf9463711b7b` | Two right answers: At the end of the 1980s, what title was bestowed upon Michael Jackson?…        |
| `OPEN-394fe7d4a9375eeae872` | False fact in the prompt: In the early 1960s, John Hammond signed a Canadian-born baritone singe… |
| `OPEN-39e262a3536fea6810c0` | False fact in the prompt: He is often cited as the ideal rock drummer and was known as "Bonzo." … |

### Found in the film-001 batch (2026-12-31)

Flagged by a translator and confirmed by an independent fact check (web search) or by the
independent reviewer:

| Record                      | Problem                                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPEN-065e8271143763b529a4` | Wrong answer key: Bud Fowler played professionally from 1878 (SABR Games Project 'May 17, 1878: Bud Fowler becomes the first Black player in |
| `OPEN-13482d07d3c008cbac21` | Wrong answer key: 'The Artist' (2011), a silent film, won Best Picture at the 84th Academy Awards in 2012 (Wikipedia 'The Artist (film)'; NP |
| `OPEN-16c480519aa7f8553565` | False fact in the prompt: Downey's Palm Springs arrest (Merv Griffin's hotel, cocaine) was over Thanksgiving weekend in November 2000 (Salon |
| `OPEN-1d6bd4bd245e814d9393` | Options do not answer the question: Roth's 'nothing to do with business' speech is about the killing of Moe Greene (Wikipedia 'Hyman Roth',  |
| `OPEN-28941509ddfc1defabbe` | Options do not answer the question: The character is Travis Bickle (Wikipedia 'Travis Bickle'; IMDb tt0075314). The options are all film tit |
| `OPEN-2d3a3d9bebfc1ba4f023` | False fact in the prompt: At the 1980 (52nd) Academy Awards, Duvall was only nominated for Best Supporting Actor for 'Apocalypse Now'. Melvy |
| `OPEN-2de37979bb34b10f9cb0` | False fact in the prompt: 'David and Bathsheba' was a box-office success, listed as the top-grossing film of 1951 with about $7 million in U |
| `OPEN-349d380a741562f64548` | False fact in the prompt: Sarandon and Robbins met on 'Bull Durham' and became a couple in 1988. Their 2009 split was reported as the end of |
| `OPEN-3677db4932099a065cb5` | False fact in the prompt: Orin Scrivello comes from the 1982 stage musical and its 1986 film adaptation, in which Steve Martin played him (W |
| `OPEN-3d1035b3331c4ddac6b7` | Wrong answer key: World Series games ended in ties in 1907, 1912 and 1922. The last was Game 2 of 1922, Giants v Yankees, 3–3, called after  |
| `OPEN-3fa0dc7dfe089016bdb4` | Wrong answer key: Stella Adler was born in New York City in 1901 and died on 21 December 1992 in Los Angeles (Wikipedia 'Stella Adler'; IMDb |
| `OPEN-413fe645f9a55037960c` | False fact in the prompt: Burton (born in Pontrhydyfen, Wales; O'Brien in 'Nineteen Eighty-Four'; married Elizabeth Taylor twice) received s |
| `OPEN-06cb8be42eaa00ae4345` | SOURCE FACT: the prompt says Chaplin signed the $1,000,000 contract shortly after arriving in the US in 1910; he signed it with First Nation |
| `OPEN-146cfe99cd30032df2b9` | SOURCE FACT: Moses Malone played 21 professional seasons, only 19 of them in the NBA (2 in the ABA). The '21 seasons in the NBA' clue actual |
| `OPEN-1b78e9981d2281021716` | SOURCE FACT: the English places the decommissioning in the "Star Trek" television series, but the Enterprise NCC-1701 is decommissioned (and |
| `OPEN-257aefaa4f92804aeb95` | SOURCE FACT: the English names no show or film, so «Frank» is undefined and the question cannot be answered or checked (the translator noted |

### Found in the film-001 title update (2026-12-31)

| Record                      | Problem                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPEN-3646b0ee08ee43003648` | The correct option is "The Gunfighter", the film's own title, not a character (Gregory Peck plays Jimmy Ringo); the other options mix titles and names. |

### Found in the traditions-001 batch (2026-12-31)

Flagged by translators and confirmed by an independent fact check with web search, or by the
independent reviewer:

| Record                      | Problem                                                                                                                                                  |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPEN-0e221e14aca504ea6bb0` | Two right answers: France-Germany truces also happened in Dec 1914 (and Belgian-German): en.wikipedia 'Christmas truce' says French, German and Britis   |
| `OPEN-0f307361dd5853142e6e` | Two right answers: German bedroom pranks are real (Culture Trip 'Unusual Wedding Traditions From Germany'; The Local DE), but Chinese nao dongfang (闹洞 |
| `OPEN-34450e77914d90cf7d74` | the key 'Egypt' rests on the 1908 Catholic Encyclopedia (Clement of Alexandria, c. 200, reports Egyptian speculation about the date of Christ's birth,   |
| `OPEN-39fe0b970392f6cbcf08` | Two right answers: No single 'Native American tradition'. Black = West = death in Cherokee formulas (Mooney, 'The Sacred Formulas of the Cherokees', 1   |
| `OPEN-5932f251cec51a6fc010` | Wrong answer key: Statement is false as a US-wide tradition: Santa's arrival that ushers in the season ends the Macy's Thanksgiving Day Parade on Than   |
| `OPEN-5a4d20f5785f6c420209` | False fact in the prompt: 'Holiday for Strings' (1943) is by David Rose (en.wikipedia 'Holiday for Strings (song)', 'David Rose (songwriter)'). Leroy    |
| `OPEN-79af430c1fcad6f37480` | Wrong answer key: K2 was first climbed on 31 July 1954 by Compagnoni and Lacedelli (en.wikipedia '1954 Italian expedition to K2'; Guinness World Recor   |
| `OPEN-7b1a3c238f3dc5ce4bfd` | False fact in the prompt: At Innsbruck 1976 Piet Kleine won the 10,000 m in 14:50.59, an Olympic record but slower than Sten Stensen's world record 14   |
| `OPEN-80486336df427bf7ac46` | Wrong answer key: Pierce's tree is an unsubstantiated story; credible sources give Benjamin Harrison, 1889, as the first White House Christmas tree (e   |
| `OPEN-8e4603783e9e6737b7cf` | False fact in the prompt: Andersen's 'The Little Match Girl' is set on 'the last evening of the year', New Year's Eve, not Christmas Eve (story text a   |
| `OPEN-be2bd8c0d6314fa8e68b` | False fact in the prompt: Modugno won Sanremo four times (1958, 1959, 1962, 1966), a record shared with Claudio Villa (Guinness World Records 'Most wi   |
| `OPEN-eb04fcadfa11ae2729e8` | Two right answers: Czech Jezisek is right, but in Costa Rica el Nino Dios brings the presents on Christmas Eve (Tico Times 20 Dec 2015 'Holidays in Co   |

### Found in the pop-001 batch (2026-12-31)

Flagged by translators and confirmed by an independent fact check, or found by the independent
reviewer and confirmed by the coordinator:

| Record                      | Problem                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OPEN-0822c9b1c30f005b1753` | Wrong answer key: No option is right. Vin Diesel's mother Delora Sinclair is of English, German and Scottish ancestry; he never met his biological fat |
| `OPEN-0c6e5476057fd5e3ffcb` | Wrong answer key: The Hollywood/broadcast blacklist came from HUAC hearings and from studios/networks (Red Channels). Senator McCarthy's Senate subcom |
| `OPEN-117ed1fc4cd79a4c66cd` | False fact in the prompt: Victor Herbert was born in Dublin, Ireland, 1 Feb 1859, and was raised and trained in Germany (Stuttgart). 'German-born' is  |
| `OPEN-12a82d092982c240f06b` | Wrong answer key: The sheep statement is outdated. The flock is now about 75-79 million (ABS Australian Agriculture: Livestock 2023-24/2024-25; MLA Sh |
| `OPEN-151b35471788331cc731` | False fact in the prompt: Mikal Gilmore's «Shot in the Heart» was published in 1994, not 1995. Found by the independent reviewer, confirmed by the coo |
| `OPEN-2180852835343e73064a` | False fact in the prompt: Minnillo did not begin on Entertainment Tonight. She was Miss Teen USA 1998 and an MTV TRL VJ from 2003, and became an ET co |
| `OPEN-2a0fa05c2d885b17b960` | Wrong answer key: The Joker first appeared in Batman #1 (spring 1940), which is option o4. Detective Comics #168 (Feb 1951) is 'The Man Behind the Red |
| `OPEN-2ae4d3707312e895c58c` | Wrong answer key: Lenny Bruce's only marriage was to the stripper Honey Harlow (married 1951, divorced 1957). So o2 is true and the key o1 ('married a |
| `OPEN-2da93b65f7af7daa6a8e` | Two right answers: Ritter entered USC majoring in psychology (minor in architecture), then switched to theatre/drama and graduated in 1971 with a BFA  |
| `OPEN-2e041a830428e65baa95` | Wrong answer key: No option is right. Hank Williams Jr.'s first wife was Gwen Yeargain (m. 1971), mother of Shelton/Hank III (b. 1972). Later wives: B |
| `OPEN-33e588558ff3d5d34239` | Wrong answer key: Matthew Broderick's parents were the actor James Broderick and the playwright/painter Patricia Biow. 'Vaudeville performers' (and op |
| `OPEN-36a7a00187eb42f36a36` | False fact in the prompt: Ric Flair wrestled after 31 March 2008 (TNA 2010–2012, a last match in 2022). Found by the independent reviewer, confirmed b |
| `OPEN-3b11fc1f00f4f374074f` | Wrong answer key: So Little Time (2001-02) starred Mary-Kate and Ashley Olsen, and the twin whose name starts with M is Mary-Kate. Mary-Kate is not an |
| `OPEN-3ecacdadf388ce166244` | Wrong answer key: Taylor campaigned across Virginia for Warner in 1978; she famously choked on a chicken bone at a campaign stop in Big Stone Gap. The |
| `OPEN-436da0f9f0cf891f736a` | Options do not answer the question: The prompt asks for a character, but all options are Pfeiffer film titles; o1 even repeats the film named in the p |
| `OPEN-4f77cef22d0189403b12` | Wrong answer key: No option is right. The 1924 Theatre Guild production of They Knew What They Wanted (Garrick Theatre), where the young Meisner was a |
| `OPEN-53158d76b85b73e4cca5` | Wrong answer key: Brown was sentenced on 15 Dec 1988 to six years and paroled on 27 Feb 1991. '26 months' is roughly the time served, not the sentence |
| `OPEN-54c9d2b15fcd69fa8efe` | Two right answers: Peck had five biological children: Jonathan, Stephen and Carey with Greta Kukkonen, and Anthony and Cecilia with Véronique Passani. |
| `OPEN-690bc17352244bc4a91e` | False fact in the prompt: Pacino's HB Studio mentor was the acting teacher Charlie Laughton. Wikipedia says explicitly not to confuse him with the Bri |
| `OPEN-6c5eb2916707dabf8960` | False fact in the prompt: Robert Mitchum's sons are James and Christopher; there is no actor son Michael. Christopher played 'Michael McCandles' in Bi |
| `OPEN-7437b226053da593e529` | Wrong answer key: In calendar year 2007 Gosling got a SAG nomination (Half Nelson, announced Jan 2007), a Golden Globe nomination (Lars and the Real G |
| `OPEN-7a3a008b4e9600b0bf1a` | Wrong answer key: Jeff and Matt Hardy are the Hardy Boyz, one of WWE's best-known tag teams, with multiple WWF/WWE tag team titles (incl. 2017 Raw and |
| `OPEN-7fb0b31a251671c07928` | False fact in the prompt: Justin Timberlake has no twin sister. His half-sister Laura Katherine, from his father's second marriage, died shortly after |
| `OPEN-8af8c5efa6f2b3c4211b` | Wrong answer key: Swee'Pea is the baby left in a box on Popeye's doorstep (Thimble Theatre, July 1933) and raised by Popeye as his ward/adopted son. S |
| `OPEN-908fd2c1877ee2ac46de` | Options do not answer the question: The prompt says 'he' but names no person, so it cannot be answered on its own. It probably means Tom Cruise (about |
| `OPEN-925646c882e0a3211b67` | Two right answers: Three options fit. Ben Affleck: Casey. Tom Hanks: younger brother Jim Hanks (b. 1961), an actor and the voice of Woody in games and |
| `OPEN-96180fc3c11b20519474` | False fact in the prompt: Shean's partner was Ed Gallagher (Edward Gallagher), not 'Al Gallagher'. The key Al Shean (the Marx Brothers' maternal uncle |

### Found in the pop-002 batch (2027-01-01)

Flagged by translators and confirmed by an independent fact check or the independent reviewer:

| Record                      | Problem                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OPEN-9fbe92fafd181172aea1` | Wrong answer key: Felton sang in choirs as a boy (classicfm.com 'tom-felton-harry-potter-chorister'); his English Wikipedia early-life section says he |
| `OPEN-a219e16078b25dbffa61` | Wrong answer key: Halle Berry was Miss Teen All-American 1985, Miss Ohio USA 1986 and first runner-up at Miss USA 1986 (won by Christy Fichtner): en.w |
| `OPEN-a4d0961f979df60b7b83` | Wrong answer key: Clooney studied broadcast journalism at Northern Kentucky University (1979-81) and briefly the University of Cincinnati, following h |
| `OPEN-a68b0cf4aaeee3938ceb` | False fact in the prompt: Sea Hunt was produced by Ziv Television and aired in first-run syndication 1958-1961 after the networks passed on it, not on |
| `OPEN-a6f47553dbf8c2baeb9a` | Wrong answer key: Burt Young was born Gerald Tommaso DeLouise (en.wikipedia.org/wiki/Burt_Young; IMDb bio nm0949350; Hollywood Reporter obituary 2023) |
| `OPEN-b05c4897fccb5464d65b` | Two right answers: Jennifer Lopez attended Preston High School in the Bronx, a private Roman Catholic all-girls school (en.wikipedia.org/wiki/Jennifer |
| `OPEN-b3e0a8ff429881eb1a6d` | False fact in the prompt: Keaton was born 4 Oct 1895, Eleanor Norris 29 Jul 1918; she was 23 years younger, not his senior (en.wikipedia.org/wiki/Elea |
| `OPEN-bace0a823cc465ccfc10` | Options do not answer the question: No ship, show or work called "The Caribe Cannibal" is findable (exact-phrase web search returns only pages on the  |
| `OPEN-bd3fe940d23c7b70c2e9` | Wrong answer key: Ben Johnson is not in Rio Lobo (1970) (cast per en.wikipedia.org/wiki/Rio_Lobo and AFI catalog 20676: Wayne, Rivero, O'Neill, Elam,  |
| `OPEN-bdf055b87f62250290ff` | Two right answers: Steve Martin attended Santa Ana College, California State University, Long Beach (philosophy) and then transferred to UCLA (theater |
| `OPEN-c9617adf2aa844e94288` | Meriwether Lewis never married and had no known children, so the Arquettes cannot literally be his descendants (at most collateral relatives of his fa |
| `OPEN-d01cdf571198c1a71321` | Wrong answer key: Bernie Mac was born 5 October 1957 in Chicago (en.wikipedia.org/wiki/Bernie_Mac; encyclopedia.com 'Mac, Bernie 1957-'; biography.com |
| `OPEN-e78f4cae816165008190` | missing subject: 'Lindsay' has no surname in the English, Polish or Ukrainian, so in a mixed round a player can't tell who is meant. The translator's  |
| `OPEN-ee1c877c706d8decedd0` | Wrong answer key: Sharon Stone has married twice: Michael Greenburg (1984, divorced 1990) and Phil Bronstein (1998, divorced 2004) (en.wikipedia.org/w |
| `OPEN-f437bedeb2337280e774` | Wrong answer key: The Kirk-Uhura kiss ('Plato's Stepchildren', aired 22 Nov 1968) is a popular but false 'first': earlier TV kisses include You in You |
| `OPEN-f4beb5b0efc7ffe6d342` | missing subject (English only): the English prompt says only 'Tom', so it can't be answered in a mixed round. The Polish and the Ukrainian name Tom Cr |
| `OPEN-f7aabce113732a8df121` | Options do not answer the question: Checked the prompt text itself: 'she' has no antecedent and no person is named in the prompt or options, so the qu |
| `OPEN-f8765ffb93ed4fca5b7d` | missing subject: the English and the Polish say only 'Tom', so the question can't be answered in a mixed round. The Ukrainian adds «Том Круз», which i |

### Found in the film-002 batch (2027-01-01)

Flagged by translators and confirmed by an independent fact check or the independent reviewer:

| Record                      | Problem                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OPEN-51a2212ac25a223a2040` | Wrong answer key: Statement is false, so key True is wrong. The West Wing won 26 Emmys (95 nominations). Game of Thrones holds the drama record with 5 |
| `OPEN-53a0ae72e618daa95841` | False fact in the prompt: Charlton Heston was born 4 October 1923, not 1924 (died 5 April 2008 aged 84; en.wikipedia.org/wiki/Charlton_Heston, encyclo |
| `OPEN-61b67bc6d2f62d7828fd` | Two right answers: the question has no verifiable answer: which 'characters' count is undefined, and many Family Guy characters wear glasses (Peter, M |
| `OPEN-6378ca4da9e822f8bfea` | Two right answers: MTV launched on 1 Aug 1981 to play music videos, the first being The Buggles' 'Video Killed the Radio Star' (en.wikipedia.org/wiki/ |
| `OPEN-662713599c9c2cf7989d` | Wrong answer key: The Guano Islands Act (11 Stat. 119) was enacted 18 August 1856 and signed by President Franklin Pierce; Millard Fillmore left offic |
| `OPEN-66a4c59451bcc2fa1965` | False fact in the prompt: Phoebe marries Mike Hannigan in season 10, episode 12 'The One with Phoebe's Wedding' (aired Feb 2004), not season 9 (en.wik |
| `OPEN-67c5ce4562deda34173b` | Two right answers: ambiguous count. Obi-Wan is alive in Episodes I–IV (4, the key), but also in the theatrical animated film Star Wars: The Clone Wars |
| `OPEN-745919ed34c2b635bde3` | Wrong answer key: DiCaprio's feature film debut was Critters 3 (1991), then a small part in Poison Ivy (1992); This Boy's Life (1993) was his first ma |
| `OPEN-80e8adc3199961b583ae` | Wrong answer key: In A New Hope (1977) the exact phrase is first said by General Dodonna at the end of the Yavin briefing ('...and may the Force be wi |
| `OPEN-83b3f5b4c570717aeb2b` | Two right answers: At the 27th Grammys (1985) the song won 3 awards: Record of the Year (Tina Turner, producer Terry Britten), Song of the Year (songw |
| `OPEN-8579a90942ecc7eefeea` | Wrong answer key: The Office (US) aired 24 March 2005 to 16 May 2013 (9 seasons); Jim stays at Dunder Mifflin until the Finale, when he leaves for Ath |
| `OPEN-8599e879a82d4b1019c8` | False fact in the prompt: Johnny, not Ponyboy, kills Bob: he stabs him while the Socs are drowning Ponyboy in the fountain (en.wikipedia.org/wiki/The_ |

### Found in the film-003 batch (2027-01-02)

Flagged by translators and confirmed by an independent fact check or the independent reviewer (one found by the reviewer and confirmed by the coordinator):

| Record                      | Problem                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OPEN-8eaa0e714a83447b8d46` | Two right answers: The Dukes of Hazzard ran 7 seasons (CBS 1979-1985), but the original The Twilight Zone ran only 5 (CBS 1959-1964), and no revival r |
| `OPEN-8eac41d5bbe43e60fb30` | Options do not answer the question: The English options are film titles (Thank You for Smoking, Prime, The 30 Year Old Virgin, Syrianna), not characte |
| `OPEN-92a957f9f2f2c77f939a` | Wrong answer key: Gohan was born in Age 757 and first turned Super Saiyan in the Room of Spirit and Time in Age 767, just before the Cell Games: 10 ye |
| `OPEN-949aa25bc9babda4b54c` | Options do not answer the question: The English options are film titles (Passed Away, For the Boys, ...), not actors. The key in the Polish options is |
| `OPEN-9a0039757b330ded25dd` | Wrong answer key: Dirty Dancing: Havana Nights (2004) is the franchise's follow-up and is also released as 'Dirty Dancing 2' (Wikipedia redirects Dirt |
| `OPEN-9afe0e4c306f851b1211` | Wrong answer key: David Bowie played Jareth in Labyrinth (1986). His birth name is David Robert Jones, and 'David Bowie' is his stage name. The key an |
| `OPEN-9fa02b578d1b4ba5966f` | False fact in the prompt: Allan Carr (misspelled 'Alan') produced Can't Stop the Music (1980) and Grease. He did not star in them. The stars were the  |
| `OPEN-a5e2c57dff2012b218a9` | Wrong answer key: the key (1973, The Poseidon Adventure) appears wrong. Ragtime (1981 film, 1982 ceremony) received eight nominations (supporting acto |
| `OPEN-ab4159ed04cf6452e25c` | False fact in the prompt: George W. Bush was played in Oliver Stone's W. (2008) by Josh Brolin, not James Brolin (his father). James Brolin played Ron |
| `OPEN-b15c206c5f1d5a8e8ad2` | Wrong answer key: The Brady Bunch ran 117 episodes over 5 seasons (ABC 1969-1974). Mike Lookinland was a regular as Bobby throughout and is credited i |
| `OPEN-b2610013979220ef2cd3` | Options do not answer the question: The English options are Batman film titles (Batman Returns, Batman Forever, Batman and Robin, Batman), not charact |
| `OPEN-b40617d7bb0034f95f28` | False fact in the prompt: Cary Grant was nominated for Best Actor for Penny Serenade (14th Academy Awards, 1942) and None but the Lonely Heart (17th,  |
| `OPEN-b5c49fb6006dd5e48cbf` | False fact in the prompt: I Am Legend opened in the US on 14 December 2007, not 2008. The Pursuit of Happyness (2006) is right, and the key Will Smith |
| `OPEN-b714a4708444583012dc` | Two right answers: Adam Sandler was born in Brooklyn, New York City (9 Sept 1966). Brooklyn is a borough of New York City, so 'New York, New York' (o4 |
| `OPEN-b992d52de85686e1aaad` | Wrong answer key: Anthony Quinn (o2, born in Mexico) won Best Supporting Actor for Viva Zapata! at the 25th Academy Awards (March 1953), nine years be |
| `OPEN-c0cb3e9245b71a158c35` | False fact in the prompt: The 1998 AFI list has several 1990s films: Schindler's List (no. 9), The Silence of the Lambs, Forrest Gump, Dances with Wol |
| `OPEN-cd9aaafa4ea387bae7fe` | Wrong answer key: After ABC cancelled Too Close for Comfort in 1983, it kept its title in first-run syndication (1984-1986). It was retitled The Ted K |
| `OPEN-da9a2d9e7776eb0e5d41` | Two right answers: Lou Grant was created by James L. Brooks, Allan Burns and Gene Reynolds. 'James Burns' (a mix of the two names) and 'James Burrough |
| `OPEN-dc1c5ee3ae067fed971e` | Two right answers: o3 is untrue as well: in the film Sol chooses euthanasia after learning what soylent green is; terminal cancer was Edward G. Robins |
| `OPEN-ddcdbce62e371da6cae4` | False fact in the prompt: Super Smash Bros. Melee has no '10-Minute Melee' (its Multi-Man Melee modes are 10-Man, 100-Man, 3-Minute, 15-Minute, Endles |
| `OPEN-de61c4e5c9d271efa1e4` | Wrong answer key: In season 4, episode 1 'Walk, Man' (2001), Carrie and Doug hire the professional dog walker Holly Shumpert (Nicole Sullivan) to take |

### Found in the film-004 batch (2027-01-02)

Flagged by translators and confirmed by an independent fact check (one found by the reviewer and confirmed by the coordinator):

| Record                      | Problem                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OPEN-e3ea266f9270bac95104` | Options do not answer the question: No option is true of everyone listed. The list is notable burials at Woodlawn Cemetery in the Bronx (Ellington, th |
| `OPEN-ec9da468d469fb489c42` | False fact in the prompt: Children of the Corn III: Urban Harvest (1995) is a sequel in the series drawn from Stephen King's short story 'Children of  |
| `OPEN-ee30ed891e8ab28a18ec` | False fact in the prompt: the film (Fathers' Day, Ivan Reitman, with Robin Williams and Billy Crystal) was released in May 1997, not 1996. Julia Louis |
| `OPEN-ee655df4dd3dcbd4857f` | False fact in the prompt: Roman Holiday was shot on location in Rome (and Cinecitta) in summer 1952 and released in August 1953, so 'filmed in 1953' i |
| `OPEN-f7eac0152ee594ed63ff` | False fact in the prompt: Holbrook's touring one-man show was Mark Twain Tonight! (from 1954, about Mark Twain); no touring one-man Lincoln show is re |

### Found in the history-001 batch (2027-01-02)

Flagged by translators and confirmed by independent fact checks or the independent reviewer (three found by the reviewer and confirmed by the coordinator):

| Record                      | Problem                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `OPEN-01761aecaf3001d3d732` | Two right answers: Hungary is the classic answer, but Poland also revolted in 1956: the Poznan uprising of 28-30 June 1956 (workers' revolt with anti- |
| `OPEN-0336df0ae538efb69e82` | False fact in the prompt: The biblical Nebuchadnezzar (2 Kings 24-25, Daniel, Jeremiah) is Nebuchadnezzar II (r. 605-562 BC); Nebuchadnezzar I (12th c |
| `OPEN-056e350558d327903a4c` | False fact in the prompt: Napoleon was born 15 Aug 1769 (key fits), but WWII officially ended on 2 Sep 1945 with Japan's signed Instrument of Surrende |
| `OPEN-05fbebd60a84ea9ee1cb` | Two right answers: Key 2 (Hancock and Thomson) rests on a disputed tradition: the fair copy they supposedly signed on 4 July is lost, and most histori |
| `OPEN-0836f2fdb123f10dfd30` | Wrong answer key: Slavic expansion began in the 5th-6th centuries (Sclaveni crossing the Danube from the early 6th c., per Procopius and Jordanes); Ba |
| `OPEN-08cd42668a89fafe7a30` | Wrong answer key: Keyed option says 'rule of the Legislative Assembly 1793-1794', but the Legislative Assembly sat Oct 1791-Sep 1792; the Terror (Sep  |
| `OPEN-0c2b77e428b4b0355927` | False fact in the prompt: Minor: Alexander (born July 356 BC, died June 323 BC) died aged 32, not 33 (Plutarch: lived 32 years 8 months). Key unaffect |
| `OPEN-10febc9e79f752c10c85` | Wrong answer key: The Dogger Bank incident (Russian Baltic Fleet fired on Hull trawlers, mistaking them for Japanese torpedo boats) happened on the ni |
| `OPEN-11d0e4ad0c8c562183b4` | Wrong answer key: 4 July 1776 is the birthday because Congress adopted the Declaration (the text is dated 4 July); the signing of the engrossed copy b |
| `OPEN-1272365a84331f393f31` | Two right answers: Besides being his wife, Catherine was Peter III's second cousin: her mother Johanna Elisabeth of Holstein-Gottorp was a first cousi |
| `OPEN-14c05856fbf30aafbd1c` | False fact in the prompt: Minor anachronism: in the 16th-17th c. Gibraltar was Spanish (captured 1704, ceded to Britain by the Treaty of Utrecht 1713) |
| `OPEN-1814140a2c7578d8dcd8` | Options do not answer the question: English asks 'after which defeat' but the options are country pairs ('Poland and Lithuania', 'Poland and Estonia', |
| `OPEN-1b5740c70c139004abd7` | False fact in the prompt: William I was not the only one: Claudius's Roman invasion (AD 43) conquered Britain across the Channel, William of Orange la |
| `OPEN-22de8a197e023bd2a352` | False fact in the prompt: Only two events are in the 1980s: Velvet Revolution (17 Nov-29 Dec 1989) and US invasion of Panama (20 Dec 1989). Winter of  |
| `OPEN-27f04a6fb22da0445dc8` | False fact in the prompt: Ohio's eight presidents span 1841–1923 (W. H. Harrison took office in 1841; cf. the book 'The Ohio Presidents: Eight Men … 1 |
| `OPEN-2957de3c849055de34f8` | Wrong answer key: Alexander won battles in Greece (Chaeronea, Thebes) and the Middle East (Issus, Tyre, Gaza, Gaugamela) but none in Africa: Egypt's s |
| `OPEN-2ac40f53d1c8f677fcd0` | Two right answers: Osaka (Naniwa-kyo, Naniwa Nagara-Toyosaki Palace) was the imperial capital 645-655 under Emperor Kotoku and again briefly in 744 un |
| `OPEN-2afdd659bdd0f319dba2` | Wrong answer key: 225 Ma is Late Triassic (Norian); the Middle Triassic is c. 247-237 Ma (ICS chart). Oldest accepted dinosaurs are c. 233-231 Ma (Eor |
| `OPEN-2d1f792463b6deaec0b0` | False fact in the prompt: The al-Qaeda Kuala Lumpur summit was 5-8 Jan 2000, not Jan 2001; the CIA told the FBI about al-Mihdhar/al-Hazmi in Aug 2001  |
| `OPEN-2d346975e4218858245a` | False fact in the prompt: Minor: Oscar Hammerstein I built his first New York theatre, the Harlem Opera House, in 1889; 1899 is the Victoria Theatre.  |
| `OPEN-2d6aff25d4b512677dd5` | Two right answers: Plesiosaurs also fit: they first appeared in the latest Triassic (Rhaetian, c. 203-201 Ma; Rhaeticosaurus) and thrived through the  |
| `OPEN-2d9a26129a34b385ff3d` | Wrong answer key: FBI Ten Most Wanted poster gave bin Laden's height as 6'4" to 6'6" (193-198 cm), so 'over six feet tall' is True; key False is wrong |
| `OPEN-2f2b85dd01ef818c0111` | Two right answers: General Friedrich Fromm was executed on 12 March 1945 (History.com 'This Day in History', March 12: 'General Fromm executed for plo |
| `OPEN-323ba896e8bed69ed196` | Wrong answer key: Dinosaur fossils are known from all seven continents, Antarctica included (Cryolophosaurus ellioti, Glacialisaurus, Antarctopelta; W |
| `OPEN-32b0476e1648ac459cc7` | Wrong answer key: Key 'False' contradicts current scholarship: genomic study of warrior grave Bj 581 at Birka found a woman (Hedenstierna-Jonson et al |
| `OPEN-3612edef4ceb3ce6bbe9` | Wrong answer key: Clemson is the right school but the year is wrong: Harvey Gantt was admitted under a January 1963 appeals-court order and enrolled 2 |
| `OPEN-3928085ae63caccd4842` | False fact in the prompt: Outdated: after the March 2021 China re-release Avatar regained 1st place among highest-grossing films (about $2.92 bn now;  |
| `OPEN-3c5987b14faeb0719037` | Two right answers: The Schwerpunkt (Army Group A, Panzer Group Kleist) crossed Luxembourg AND the Belgian Ardennes to break through at Sedan/Dinant on |
| `OPEN-3f882ccf925494ebe3e0` | False fact in the prompt: The Golden Speech was given on 30 November 1601, not 30 October 1602 (Wikipedia 'Golden Speech'; UK National Archives 'The G |
| `OPEN-40ef154540c23cc0b4d3` | Two right answers: disputed key. Reagan is commonly listed among left-handed US presidents (naturally left-handed, taught to write with his right hand |
| `OPEN-45905081b9684c716c3d` | False fact in the prompt: The southernmost tip of Africa is Cape Agulhas, not the Cape of Good Hope (Wikipedia 'Cape Agulhas', 'Cape of Good Hope'); a |
| `OPEN-49256f9c873fd1247727` | False fact in the prompt: The premise is a legend: no Andorran declaration of war on Germany in 1914 and no 1958 peace treaty are on record (Wikipedia |
| `OPEN-496b8f85298f8c77421e` | Wrong answer key: Merovingians c. 457-751 overlap the legendary Arthurian period, but the chivalric Grail romances were written from c. 1180-1190 (Chr |
| `OPEN-4a68b3afee7084fc989c` | False fact in the prompt: Berry Gordy started Motown (Tamla, 1959) with an $800 family loan, not $700 (Wikipedia 'Motown'); the answer (1959 vs 1956)  |
| `OPEN-4d5c8636c4ee85b0dd4e` | Wrong answer key: Statement is inaccurate in both details: official Nedelin death toll is 78 (estimates 92-126+ are disputed), and the USSR first ackn |
| `OPEN-5146fe91d2ec35ce5d62` | False fact in the prompt: Cnut the Great, King of England 1016-1035, is also called 'the Great' (Wikipedia 'Cnut'; Ancient Origins 'Why was Alfred the |
| `OPEN-51d20e88f8b7b1c29994` | Wrong answer key: current estimates of World War II deaths are 70–85 million (Wikipedia 'World War II casualties'), so the distractor '72 million' fit |
| `OPEN-52996d9ce172ff30d662` | False fact in the prompt: Hitler was not elected Chancellor; President Hindenburg appointed him on 30 January 1933 (Wikipedia 'Adolf Hitler's rise to  |
| `OPEN-543186abd2e226c16673` | False fact in the prompt: Battle of Grunwald (1410) belongs to the Polish-Lithuanian-Teutonic War 1409-1411, not the Thirteen Years' War 1454-1466; on |
| `OPEN-55bcf2d7f0be124f7ca1` | Two right answers: Patton is best known for his volatile temper (1943 slapping incidents; Wikipedia 'George S. Patton', 'George S. Patton slapping inc |
| `OPEN-560a2b1394b8de083cc3` | Wrong answer key: As written (no 'colour' sense) the keyed 17th c. is wrong: 'pink' the flower (Dianthus) is attested from the 1560s (o3, 16th c.) and |
| `OPEN-568ee0f20ddac3a0f112` | False fact in the prompt: the 1969 'Football War' between El Salvador and Honduras lasted about 100 hours (14–18 July), not six days (Wikipedia 'Footb |

## Evidence

Reviewer findings with the reasoning: `content/review/translations/music-001.json`
(`verdict: source_defect`) and `content/review/project_quarantine.jsonl`.

## Notes

The Ukrainian translation reproduced the English faithfully, so no wording could fix these: the
records are quarantined in every language through `content/review/project_quarantine.jsonl`
(read by the content loader, reason `quarantined`). Translation reviews also check the source
facts from now on; more such records are likely in the 24k imported ones. A fix means a new
record written for the project with sources (phase 7c style), not an edit of the archive.
