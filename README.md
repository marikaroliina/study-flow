

# Study Flow

**Opintojen suunnittelun ja tehtävien hallinnan web-sovellus opiskelijoille.**

Study Flow on opiskelijoille suunnattu responsiivinen web-sovellus, jonka tavoitteena on helpottaa opintojen suunnittelua, tehtävien ja palautuspäivien hallintaa sekä oman opiskelun edistymisen seurantaa.

Sovellus kokoaa opintojaksot, tehtävät ja opiskeluun käytetyn ajan yhteen paikkaan.

## Ominaisuudet

Projektin ensimmäiseen toimivaan versioon (MVP) on suunniteltu seuraavat ominaisuudet:

- Käyttäjän rekisteröityminen ja kirjautuminen
- Opintojaksojen lisääminen, muokkaaminen ja poistaminen
- Tehtävien hallinta, palautuspäivät ja prioriteetit
- Tehtävien merkitseminen valmiiksi
- Pomodoro-ajastin ja opiskelusessioiden tallentaminen
- Opiskeluun käytetyn ajan seuranta
- Edistymisen tarkastelu tilastojen avulla
- Suomen- ja englanninkielinen käyttöliittymä
- Responsiivinen ja saavutettava käyttöliittymä

Mahdollisia jatkokehitysideoita ovat kalenterinäkymä, tumma ja vaalea teema sekä tekoälypohjaiset opiskelusuositukset.

## Teknologiat

| Osa-alue | Teknologiat |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Tietokanta | PostgreSQL |
| Testaus | Vitest |
| Versionhallinta | Git, GitHub |
| CI/CD | GitHub Actions |
| Projektinhallinta | GitLab |

## Projektin rakenne

Projektin suunniteltu kansiorakenne:

```text
study-flow/
├── frontend/       # Käyttöliittymä
├── backend/        # Palvelin ja API
├── database/       # Tietokanta
├── docs/           # Dokumentaatio
├── .github/        # GitHub Actions
├── .gitignore
└── README.md
```

## Asennus ja käynnistäminen

Projektin paikalliset asennus- ja käynnistysohjeet täydennetään kehitysympäristön valmistuttua.

Sovelluksen kehittämisessä käytetään Node.js:ää ja PostgreSQL-tietokantaa.

## Testaus

Projektissa hyödynnetään automaattista testausta Vitestillä sekä GitHub Actions -työnkulkuja.

Testauksen tavoitteena on varmistaa sovelluksen toimintojen oikeellisuus sekä frontendin, backendin ja tietokannan yhteistoiminta.

Lisäksi projektissa huomioidaan käytettävyys, saavutettavuus ja tietoturva.

## Projektiryhmä

Projekti toteutetaan kolmen opiskelijan ryhmätyönä.

| Jäsen | Vastuualue projektin alussa |
|---|---|
| Aimo | Frontend ja käyttöliittymän toteutus |
| Kai | Backend ja PostgreSQL-tietokanta |
| Mari | GitHub-yhteistyö, testaus, integraatio ja dokumentointi |

Kaikki ryhmän jäsenet osallistuvat myös yhteiseen suunnitteluun, testaukseen ja projektin etenemisen seurantaan. Rooleja voidaan myös vaihdella projektin aikana.

## Projektin aikataulu

Projektin suunniteltu kesto on kahdeksan viikkoa.

| Viikko | Työvaihe |
|---|---|
| 1 | Projektin suunnittelu ja työnjako |
| 2 | Kehitysympäristön perustaminen |
| 3 | Käyttäjähallinta |
| 4 | Opintojaksot ja tehtävät |
| 5 | Tehtävien tilat ja dashboard |
| 6 | Pomodoro-ajastin ja tilastot |
| 7 | Kielivalinnat, testaus ja viimeistely |
| 8 | Julkaisu ja dokumentointi |

## Projektin tila

🚧 **Kehitteillä**

Projekti on alkuvaiheessa. Backendin ja PostgreSQL-tietokannan tekninen perusta on toteutettu, ja käyttöliittymän sekä muiden toimintojen kehitys etenee projektisuunnitelman mukaisesti.

## Projektin tavoite

Lopputuloksena on toimiva verkkosovellus, jonka avulla opiskelija voi hallita opintojaksojaan ja tehtäviään, seurata opiskeluaikaansa ja tarkastella omaa edistymistään.