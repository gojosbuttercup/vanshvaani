# VanshVaani वंशवाणी

Answer simple questions about your family, aloud or by typing, and get the family tree that inherited land needs.

**[Open VanshVaani](https://gojosbuttercup.github.io/vanshvaani/)**

It asks one question at a time, in Hindi or English, draws the family tree as you answer, asks about anyone missing, and puts together a draft case file for inherited land in Bihar (Form 3(1)).

- Speaking works in Chrome, on a computer or an Android phone. Typing works everywhere.
- What you say and type stays in your browser tab, except that Chrome may use Google to turn your speech into text and to read the questions aloud, names included.
- It never works out anyone's share, never leaves out someone who was mentioned, and never keeps Aadhaar or bank numbers.
- It makes a draft. It is not a government website, and not legal advice.

The questions, rules, papers and sources for this one form are in `pack-bihar.js`. The rules that decide what to ask next are in `engine.js`. `answers.js` and `names.js` understand the answers, and ask back when they are not sure.
