// Wisecrackers and Galahs! playtest rules (booklet, 13/12/2026) as game data.
// Card art: assets/art/cards/NN.webp, numbered venue by venue (CL, TR, SS, CH), powers in POWERS order.

export const VENUES = {
  CL: { name: "Comedy Lounge", colour: "#D4A82A", ink: "#1A1A1A", wash: "gold",
        you: "Tell a joke.", who: "Anyone at the table.", bonus: "The first to say the punchline." },
  TR: { name: "Trivia Room", colour: "#B25140", ink: "#FBF3E6", wash: "red",
        you: "Read out a True or Galah? question. You're the quizmaster.",
        who: "Everyone at once. On a count of three: thumbs up for True, thumbs down for Galah.",
        bonus: "The right player with the fewest tokens. Tied? The one with the fewest Power Cards, then the one nearest your left." },
  SS: { name: "Silent Stage", colour: "#1B6CA8", ink: "#FBF3E6", wash: "blue",
        you: "Act out a charade, in silence.", who: "Anyone at the table.", bonus: "The first to guess it." },
  CH: { name: "Choir Loft", colour: "#1A3A2A", ink: "#FBF3E6", wash: "green",
        you: "Sing a new verse to a carol everyone knows.", who: "Nobody. Just enjoy it.",
        bonus: "Nobody. You keep the card you drew." },
};
export const VENUE_ORDER = ["CL", "TR", "SS", "CH"];

// when: "mine" = on your own turn (step 1), "draw" = as you draw, "theirs" = on someone else's turn,
// "react" = when a power is aimed at you, "passive" = Wild Act (pairs with anything)
export const POWERS = [
  { id: "second_crack", name: "Second Crack", animal: "kookaburra", when: "draw",
    text: "When you draw: don't fancy that card? Bin it and draw again." },
  { id: "warm_up", name: "Warm-Up Act", animal: "bilby", when: "draw",
    text: "When you draw: take two cards. Perform one, and bury the other (put it on the bottom of the deck)." },
  { id: "ovation", name: "Standing Ovation", animal: "platypus", when: "react",
    text: "Cancel any power aimed at you, including Mime Time, Giggle Box and a Clap Back." },
  { id: "prop_master", name: "Prop Master", animal: "numbat", when: "mine",
    text: "Only when you're behind: take any token from the Pool. Your turn ends straight away. Behind means nobody has fewer tokens than you and someone has more." },
  { id: "wild", name: "Wild Act", animal: "galah", when: "passive",
    text: "Pairs with anything. Cash it with any card you hold." },
  { id: "swoop", name: "Swoop", animal: "magpie", when: "mine",
    text: "Take the top card off the discard pile. It waits a round before you can cash it." },
  { id: "pie", name: "Pie in the Face", animal: "emu", when: "mine", targeted: true,
    text: "Take any Power Card from any player. It waits a round before you can cash it." },
  { id: "hook", name: "Stage Hook", animal: "dingo", when: "mine", targeted: true,
    text: "Pick one of another player's Power Cards. They discard it." },
  { id: "intermission", name: "Intermission", animal: "koala", when: "theirs", targeted: true,
    text: "Before they draw: skip their turn." },
  { id: "clap_back", name: "Clap Back", animal: "lyrebird", when: "react",
    text: "Send a power aimed at you back to whoever played it. If it's Pie in the Face or Stage Hook, you pick the card. Clap Back on Intermission makes its player miss their next turn. It doesn't work on Mime Time, Giggle Box or another Clap Back." },
  { id: "mime", name: "Mime Time", animal: "echidna", when: "theirs", targeted: true,
    text: "After they draw a Comedy Lounge or Choir Loft card: they act their joke or carol as a silent charade. The first right guess wins a bonus card, but you can't win it." },
  { id: "stage_left", name: "Stage Left Stage Right", animal: "quokka", when: "mine",
    text: "Everyone picks one of their Power Cards face-down and passes it left, all at once." },
  { id: "giggle", name: "Giggle Box", animal: "cockatoo", when: "theirs", targeted: true,
    text: "After they draw: a stare-off. If they smile or laugh first, you take the card they drew and their turn ends. If you crack first, nothing happens." },
];

export const cardVenue = (n) => VENUE_ORDER[Math.floor((n - 1) / 13)];
export const cardPower = (n) => POWERS[(n - 1) % 13];
export const cardArt = (n) => `assets/art/cards/${String(n).padStart(2, "0")}.webp`;
export const animalArt = (a) => `assets/art/cast/${a}.webp`;
export const tokenGoal = (players) => (players >= 6 ? 2 : 3);
