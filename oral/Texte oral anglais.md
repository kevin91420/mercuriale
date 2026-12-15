# Mercuriale · Oral 5 min · texte en anglais
À lire à voix haute. Le rappel en français est entre parenthèses.

## Slide 1 · The agent reads.

About 10 seconds.

“Hello. We built Mercuriale. It is an agent for bakeries. It watches the prices of suppliers. The agent reads and calculates. The owner decides.”

(En français : on présente Mercuriale, un agent qui surveille les prix des fournisseurs. L’agent lit, le patron décide.)

## Slide 2 · Everything by hand.

About 30 seconds.

“Today, how does a baker check prices? Everything by hand. The invoices pile up. To see if a price went up, you must find the old invoice. Then you work out the price per kilo. One supplier sells a 2-kilo pack. Another one sells a 25-kilo bag. Then you compare with the other suppliers. Nobody has time to do this every week. So prices go up a little at a time, and nobody sees it.”

(En français : aujourd’hui tout se fait à la main, personne n’a le temps, donc les hausses passent sans qu’on les voie.)

## Slide 3 · What we bring.

About 30 seconds.

“This is what we bring. Before, you had to find the old invoice. Now, all prices are kept in one place. The price per kilo is done for you, to the cent. Mercuriale compares with the other suppliers, and with the French market. And the baker gets a clear alert, right after the invoice. But the owner still decides.”

(En français : avant / avec Mercuriale, et la décision reste au patron.)

## Slide 4 · Just take a photo.

About 25 seconds.

“In practice, it is an app on the phone. One: the owner takes a photo of the invoice. Two: she checks what the agent read, line by line. Three: the agent shows the price increase, and she decides. Negotiate, switch supplier, or keep.”

(En français : 1 photo, 2 vérifier, 3 décider.)

## Slide 5 · The AI reads. The code calculates.

About 20 seconds.

“Behind the app, there is an n8n workflow. Gemini reads the invoice. That is all the AI does. The price per kilo and the price increase are calculated by code, not by the AI. Two rules. One: nothing is saved without the owner’s approval. Two: Mercuriale never sends anything to the supplier. And we only use free tools. Let’s show you.”

(En français : l’IA lit, le code calcule ; rien n’est enregistré sans validation, rien n’est envoyé au fournisseur.)

## Slide 6 · Demo

2 min 30. Open the app with the link that has the key (keep it private, never show it on screen). The app is in French: say “The app is in French, because it is for French bakers.”

1. « Aujourd’hui » screen (15 s): “In the morning, the owner opens the app. She sees what is waiting for her, and the price increases.”

2. « Scanner » (30 s): upload a test invoice, choose « Facture ». “She takes a photo of the invoice, or uploads a PDF.” While it reads: “Gemini is reading the invoice, line by line.”

3. « À valider » (45 s): open the reading. Show a pink line if there is one. “Nothing is saved before she approves. She can fix a line, or refuse.” Tap « Valider la lecture ».

4. The alert (45 s): “Here is the price increase. How much, and the cost per month. The price at other suppliers, and the French market.” Tap « Négocier »: “The message is ready. But she sends it herself. Mercuriale never contacts the supplier.”

5. « Mes prix » (15 s): “All her prices per kilo, in one place.”

Plan B if the network or the reading fails: go back to slide 4 (the 3 real screens), or play the video from 0:57.

## Slide 7 · It works, and we checked it.

About 30 seconds.

“What we proved. Checking one invoice goes from 45 minutes to 6. This is an estimate. We still need to time it with real bakers. In our test, the 3 price increases are right, to the cent. And no price is saved without approval. We tested every way to say no. We have the n8n run numbers as proof.”

(En français : 45 → 6 min estimé, 3 hausses sur 3 justes, 0 prix sans validation.)

## Slide 8 · Thank you.

About 10 seconds.

“Mercuriale reads, calculates and warns. The baker stays in control. Thank you. Do you have any questions?”

(En français : merci, on prend vos questions.)
