// Mary's Storybook Mad Libs — Expanded Story Library (Christmas 2026 Edition)
// Every page uses 1–3 character keys from: ['mary', 'ransom', 'hobbs', 'jc', 'chris', 'allie']
// Templates support {{key}}, {{a:key}} (smart a/an), and {{A:key}} (capitalized smart A/An).

window.CAST_LABELS = {
    mary: "Mary",
    jc: "JC",
    ransom: "Ransom",
    hobbs: "Hobbs",
    chris: "Chris",
    allie: "Allie"
};

window.STORIES = [
    {
        id: "super-mommy",
        title: "Super Mommy & Captain Ransom",
        badge: "Saturday-Morning Comic",
        icon: "🦸‍♀️",
        tagline: "An ordinary Conyers morning turns into a full-scale living room rescue mission.",
        artStyle: "Bold 1990s Saturday-morning superhero cartoon cel-animation and Silver-Age comic book art, thick hand-inked black outlines, Ben-Day halftone comic dot shading, punchy saturated primary colors (cobalt blue, crimson, bright gold, forest green), crisp cel-shaded highlights, dynamic superhero comic-panel framing",
        loadingMessages: [
            "Pressing Super Mommy's forest-green cape...",
            "Checking Captain Ransom's snack pockets...",
            "Briefing Inspector Hobbs on tactical maneuvers...",
            "Inking the dramatic comic-book finale..."
        ],
        inputs: [
            {
                key: "coffee",
                label: "Your Favorite Bold Coffee",
                hint: "An essential morning fuel (noun)",
                placeholder: "e.g., dark-roast oat latte",
                suggestions: [
                    "triple-shot dark roast",
                    "smoky espresso cortado",
                    "velvety brown-sugar shaken espresso",
                    "bold Ethiopian pour-over",
                    "midnight mocha cold brew"
                ]
            },
            {
                key: "villain",
                label: "A Silly Household Nemesis",
                hint: "Something ridiculous causing chaos at home (noun)",
                placeholder: "e.g., Mount Laundry Monster",
                suggestions: [
                    "Mount Laundry Monster",
                    "Sock-Eating Couch Gremlin",
                    "Tornado of Loose Legos",
                    "Rogue Robotic Vacuum King",
                    "Swarm of Unmatched Tupperware Lids"
                ]
            },
            {
                key: "gadget",
                label: "An Ordinary Household Item Turned Super-Gadget",
                hint: "Something you'd grab in a pinch (noun)",
                placeholder: "e.g., silicone spatula",
                suggestions: [
                    "glowing wooden spoon",
                    "turbo-charged lint roller",
                    "boomerang dish towel",
                    "laser-guided baby wipe dispenser",
                    "mighty silicone spatula"
                ]
            },
            {
                key: "snack",
                label: "Favorite Dark Chocolate or Power Treat",
                hint: "What restores Super Mommy's superpowers (noun)",
                placeholder: "e.g., sea-salt dark chocolate bar",
                suggestions: [
                    "sea-salt dark chocolate square",
                    "espresso truffle",
                    "almond butter dark chocolate cup",
                    "warm raspberry dark chocolate brownie",
                    "crunchy cacao nib bark"
                ]
            },
            {
                key: "catchphrase",
                label: "Heroic Family Catchphrase",
                hint: "Something dramatic to shout mid-battle",
                placeholder: "e.g., Not on my watch, bucko!",
                suggestions: [
                    "By the power of bold coffee!",
                    "Not before naptime, villain!",
                    "Intentionality prevails!",
                    "Assemble the snack brigade!",
                    "To the living room and beyond!"
                ]
            },
            {
                key: "victory_dance",
                label: "A Goofy Victory Celebration Move",
                hint: "An action or dance move (verb + phrase)",
                placeholder: "e.g., synchronized disco shimmy",
                suggestions: [
                    "synchronized living-room disco shimmy",
                    "slow-motion victory moonwalk",
                    "triumphant pajama twirl",
                    "double-espresso jazz hands",
                    "champion couch-cushion bounce"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "ransom"],
                scene: "Mary wearing a stylish forest-green superhero cape over cozy clothes, cheerfully pouring a steaming mug of {{coffee}} in a sunlit Georgia kitchen, while 3-year-old Ransom stands proudly beside her wearing a homemade superhero cape made from a towel, ready for adventure",
                text: "Dawn broke golden over Conyers as Super Mommy fueled up with a steaming mug of {{coffee}}. Beside her, Captain Ransom tightened his cape, eyes sparkling and ready for whatever chaos Tuesday dared to bring."
            },
            {
                characters: ["mary", "ransom", "hobbs"],
                scene: "Action comic frame in a cozy sunlit living room where a comical, towering {{villain}} bursts dramatically from the hallway, while Super Mommy Mary strikes a heroic protective stance, Captain Ransom brandishes {{a:gadget}} like a superhero wand, and German Shepherd Hobbs barks bravely at their side",
                text: "Suddenly, the floorboards rumbled—the notorious {{villain}} had invaded the living room! Captain Ransom leaped into action waving {{a:gadget}}, while trusty German Shepherd Hobbs barked tactical backup from the rug."
            },
            {
                characters: ["mary", "jc", "ransom"],
                scene: "Dynamic comic-book turning point where JC dashes in with a heroic grin tossing {{a:snack}} to Super Mommy Mary, who catches it mid-stride with golden comic sparkles radiating around her as Captain Ransom cheers excitedly",
                text: "Just when the villain tried to take over the couch, JC slid across the hallway and tossed Super Mommy {{a:snack}}—her secret power source. One bite later, she grinned, aimed her eyes at the chaos, and shouted, \"{{catchphrase}}\""
            },
            {
                characters: ["mary", "ransom", "hobbs"],
                scene: "Triumphant heartwarming comic-book finale in a bright, tidy cozy living room with warm sunlight streaming through the windows: Super Mommy Mary and Captain Ransom doing {{a:victory_dance}} together laughing joyfully, while German Shepherd Hobbs sits proudly wearing a tiny gold star medal",
                text: "In a flash of cozy brilliance, the {{villain}} retreated for good. With peace restored before lunchtime, Super Mommy and Captain Ransom celebrated with {{a:victory_dance}} while Hobbs wagged his tail like the proudest sidekick in Georgia."
            }
        ]
    },
    {
        id: "one-with-mary",
        title: "The One With Mary Sosia",
        badge: "90s Cozy Sitcom",
        icon: "☕",
        tagline: "An orange velvet couch, warm mugs, and a coffeehouse debate nobody saw coming.",
        artStyle: "Authentic 1994 live-action 35mm television sitcom still photograph (realistic photography, NOT cartoon or painting), multi-camera TV studio lighting, soft analog 1990s Kodak film grain, nostalgic Manhattan coffeehouse and sunlit apartment set design, rich warm tungsten glow and authentic 90s wardrobe textures",
        loadingMessages: [
            "Reserving the orange velvet couch...",
            "Steaming mugs at the corner coffeehouse...",
            "Cues up the 90s acoustic guitar transition...",
            "Filming the heartwarming apartment finale..."
        ],
        inputs: [
            {
                key: "drink",
                label: "Oversized Cozy Coffeehouse Drink",
                hint: "Served in a massive ceramic mug (noun)",
                placeholder: "e.g., cinnamon honey latte",
                suggestions: [
                    "cinnamon-vanilla bold latte",
                    "double dark-chocolate mocha",
                    "maple cardamom cappuccino",
                    "extra-strong hazelnut americano",
                    "salted caramel espresso macchiato"
                ]
            },
            {
                key: "topic",
                label: "Fascinating Scripture or Historical Topic",
                hint: "Something Mary loves diving deep into",
                placeholder: "e.g., 1st-century wedding customs",
                suggestions: [
                    "1st-century Jewish wedding customs",
                    "hidden Old Testament foreshadowing",
                    "ancient Galilean carpentry",
                    "Dead Sea Scrolls detective work",
                    "the exact meaning of an obscure Hebrew word"
                ]
            },
            {
                key: "quirky_prop",
                label: "Unexpected Item Pulled Out of a Bag",
                hint: "A funny visual aid for explaining a point (noun)",
                placeholder: "e.g., vintage brass compass",
                suggestions: [
                    "color-coded giant whiteboard",
                    "ancient-looking parchment scroll",
                    "velvet pouch of shiny marbles",
                    "dramatic plastic magnifying glass",
                    "tower of sticky-noted commentary books"
                ]
            },
            {
                key: "snack",
                label: "Ultimate Comfort Snack",
                hint: "Shared around the coffee table (noun)",
                placeholder: "e.g., dark chocolate scones",
                suggestions: [
                    "warm dark-chocolate chunk scones",
                    "flaky almond croissants",
                    "homemade cinnamon biscotti",
                    "sea-salt brownie bites",
                    "gooey chocolate-dipped shortbread"
                ]
            },
            {
                key: "punchline",
                label: "Classic Sitcom Sign-Off Line",
                hint: "A funny or warm line that makes everyone laugh",
                placeholder: "e.g., Could this context BE any richer?",
                suggestions: [
                    "Could this historical context BE any richer?",
                    "I came for the coffee, I stayed for the footnotes!",
                    "And THAT is why you never skip the background chapter.",
                    "Somebody get this table another pot of dark roast!",
                    "Same couch, same time next Tuesday?"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary"],
                scene: "Mary sitting comfortably on a plush orange velvet sofa in a warm brick-walled 90s coffeehouse, holding a giant ceramic mug of {{drink}}, surrounded by open leather-bound notebooks and holding up {{a:quirky_prop}} with delighted enthusiasm",
                text: "Cue the acoustic guitar riff: Mary claimed her favorite corner of the orange velvet couch with a massive mug of {{drink}}. She had just uncovered a mind-blowing connection about {{topic}}, and she even brought {{a:quirky_prop}} to prove it."
            },
            {
                characters: ["mary", "chris", "allie"],
                scene: "Warm 90s sitcom coffeehouse gathering around a low wooden table piled with {{snack}}: Mary gesturing animatedly with {{a:quirky_prop}} while Chris and Allie lean forward laughing and amazed, cozy Edison bulbs glowing overhead",
                text: "When Chris and Allie slid into the booth with a plate of {{snack}}, Mary launched into the full backstory with sparkling clarity and intentionality. Halfway through, even the barista stopped steaming milk to listen in awe."
            },
            {
                characters: ["mary", "jc", "hobbs"],
                scene: "Cozy golden-lit 90s sitcom living room apartment scene in the evening: Mary and JC clinking mugs on a comfortable couch sharing the last of the {{snack}} and laughing warmly together, while German Shepherd Hobbs rests his chin hopefully on JC's knee",
                text: "Back home that evening with the leftover {{snack}} and Hobbs keeping a very serious eye on every crumb, JC raised his mug to Mary. She smiled and delivered the episode's closing line: \"{{punchline}}\" — and somewhere in the distance, the studio audience cheered."
            }
        ]
    },
    {
        id: "maltese-milkbone",
        title: "The Maltese Milk-Bone",
        badge: "1940s Film Noir",
        icon: "🕵️‍♀️",
        tagline: "Rain on the windowpane. Venetian blind shadows. One thoroughly suspicious mystery.",
        artStyle: "Stark black-and-white 1940s silver-gelatin film noir cinema still (pure monochrome grayscale, zero color), extreme chiaroscuro lighting, razor-sharp Venetian blind shadow stripes across the room, dramatic rim lighting, vintage 35mm film grain, classic detective trench coats and fedoras",
        loadingMessages: [
            "Adjusting the Venetian blind shadows...",
            "Handing Inspector Hobbs his magnifying glass...",
            "Dusting the living room for suspicious crumbs...",
            "Developing the final noir film reel..."
        ],
        inputs: [
            {
                key: "missing_item",
                label: "A Mysteriously Vanished Household Object",
                hint: "What went missing on a stormy Tuesday (noun)",
                placeholder: "e.g., favorite insulated coffee tumbler",
                suggestions: [
                    "prized dark-chocolate stash",
                    "favorite forest-green coffee mug",
                    "TV remote control",
                    "left fuzzy slipper",
                    "golden Milk-Bone biscuit tin"
                ]
            },
            {
                key: "location",
                label: "A Cozy Room in the House",
                hint: "The scene of the crime (noun)",
                placeholder: "e.g., sunny kitchen pantry",
                suggestions: [
                    "pantry top shelf",
                    "cozy reading nook",
                    "living room blanket fort",
                    "front porch rocking chair",
                    "hallway laundry basket"
                ]
            },
            {
                key: "clue_object",
                label: "A Bizarre Clue Left Behind",
                hint: "Something oddly incriminating (noun)",
                placeholder: "e.g., glittery dinosaur sticker",
                suggestions: [
                    "single tiny dinosaur sticker",
                    "trail of goldfish cracker crumbs",
                    "suspiciously crooked stuffed bear",
                    "mysterious crayon treasure map",
                    "giant muddy pawprint shaped like a heart"
                ]
            },
            {
                key: "suspect_excuse",
                label: "A Ridiculously Innocent Alibi",
                hint: "What a guilty toddler (or husband) might claim",
                placeholder: "e.g., a passing squirrel borrowed it",
                suggestions: [
                    "the couch cushions were simply hungry",
                    "it went on a top-secret vacation",
                    "a polite squirrel asked to borrow it",
                    "it magically teleported itself",
                    "it was hiding for its own safety"
                ]
            },
            {
                key: "interrogation_word",
                label: "A Dramatic Detective Adjective",
                hint: "How Detective Mary describes the clue (adjective)",
                placeholder: "e.g., downright bamboozling",
                suggestions: [
                    "downright bamboozling",
                    "suspiciously adorable",
                    "magnificently fishy",
                    "historically implausible",
                    "utterly preposterous"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "hobbs"],
                scene: "1940s film noir detective office scene with dramatic Venetian blind shadows: Mary wearing a stylish vintage trench coat and sleek fedora inspecting a map of the {{location}} under a warm desk lamp, while German Shepherd Hobbs wears a tiny detective hat looking intensely serious beside her",
                text: "It was a stormy Tuesday in Conyers, the kind where the rain tapped jazz on the windows. Detective Mary poured a strong cup of joe and briefed Inspector Hobbs: the prized {{missing_item}} had vanished without a trace from the {{location}}."
            },
            {
                characters: ["mary", "hobbs", "ransom"],
                scene: "Moody vintage film noir living room investigation: Detective Mary kneeling with a brass magnifying glass examining {{a:clue_object}} on the floor while German Shepherd Hobbs sniffs enthusiastically nearby, and 3-year-old Ransom stands in the background wearing oversized sunglasses trying to look super innocent",
                text: "Hobbs caught a scent by the sofa cushions and froze. Right beneath a throw pillow sat {{a:clue_object}}. When questioned, the prime mini-suspect insisted {{suspect_excuse}}. Detective Mary narrowed her eyes and murmured, \"This alibi is completely {{interrogation_word}}.\""
            },
            {
                characters: ["mary", "jc", "hobbs"],
                scene: "Warm classic noir ending scene with dramatic golden spotlight breaking through the shadows: Detective Mary triumphantly holding up the recovered {{missing_item}} with a clever smirk, JC clapping admiringly in a sharp vintage jacket, and Inspector Hobbs happily crunching a well-earned dog biscuit",
                text: "Two clever deductions later, Detective Mary uncovered the {{missing_item}} tucked neatly inside a blanket fort. JC tipped his hat in total admiration, Hobbs collected his fee in Milk-Bones, and another impossible case was closed well before bedtime."
            }
        ]
    },
    {
        id: "cat-hatastrophe",
        title: "The Calamitous Contraption",
        badge: "Whimsical Watercolor",
        icon: "🎩",
        tagline: "A friendly visit from the LaFays spirals into gloriously rhyming household bedlam.",
        artStyle: "Whimsical mid-century Dr. Seuss style pen-and-ink cartoon illustration, loose hand-drawn crosshatched black dip-pen linework, crooked wobbly impossible architecture and contraptions, minimal punchy splashes of bright red, sky blue, and sunshine yellow watercolor wash over crisp white paper with open white margins",
        loadingMessages: [
            "Squeaking a brand-new rubber toy for Hobbs...",
            "Balancing wobbling living-room contraptions...",
            "Drawing crooked Dr. Seuss watercolor splashes...",
            "Flipping an impossible breakfast tower..."
        ],
        inputs: [
            {
                key: "silly_creature",
                label: "A Silly Creature",
                hint: "Turned into a squeaky rubber toy for Hobbs (noun)",
                placeholder: "e.g., disco flamingo",
                suggestions: [
                    "bowtie-wearing platypus",
                    "disco-dancing llama",
                    "polka-dot octopus",
                    "tiny tuxedo penguin",
                    "googly-eyed lobster"
                ]
            },
            {
                key: "gadget",
                label: "A Wacky Contraption or Household Gadget",
                hint: "Something that definitely shouldn't bounce (noun)",
                placeholder: "e.g., polka-dot bubble machine",
                suggestions: [
                    "turbo polka-dot bubble blower",
                    "spring-loaded waffle catapult",
                    "musical kazoo vacuum",
                    "glitter-powered pillow launcher",
                    "bouncing spaghetti spinner"
                ]
            },
            {
                key: "sound_effect",
                label: "A Hilarious Cartoon Sound Effect",
                hint: "What noise the contraption makes",
                placeholder: "e.g., BOING-SPLORCH-TOOT",
                suggestions: [
                    "BOING-WHIRR-SPLORCH",
                    "ZING-WOBBLE-HONK",
                    "FIZZ-POP-KABOOMLE",
                    "TWANG-SQUEAK-WHOOSH",
                    "BEEP-BOP-KERPLUNK"
                ]
            },
            {
                key: "messy_thing",
                label: "Something Silly Flying Through the Air",
                hint: "Plural noun (things floating everywhere!)",
                placeholder: "e.g., rainbow socks",
                suggestions: [
                    "striped wool socks",
                    "giant marshmallows",
                    "floating rubber duckies",
                    "confetti-covered throw pillows",
                    "helium-filled teddy bears"
                ]
            },
            {
                key: "silly_rule",
                label: "A Ridiculous Emergency House Rule",
                hint: "Something absurd you must do to restore order",
                placeholder: "e.g., hopping on one foot while humming",
                suggestions: [
                    "hopping on one foot while singing opera",
                    "balancing a spoon on your nose",
                    "speaking only in dramatic pirate rhymes",
                    "doing three solemn robot spins",
                    "clapping to the beat of Jingle Bells"
                ]
            },
            {
                key: "breakfast_tower",
                label: "A Sky-High Silly Breakfast Food",
                hint: "The delicious peace offering (noun)",
                placeholder: "e.g., chocolate-chip pancake skyscrapers",
                suggestions: [
                    "mile-high blueberry pancake stacks",
                    "sprinkle-crowned Belgian waffles",
                    "cinnamon-roll Ferris wheels",
                    "french-toast castle towers",
                    "dark-chocolate-drizzled crepe pyramids"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "chris", "allie", "hobbs"],
                scene: "Whimsical pen-and-ink watercolor doorway scene: Mary laughing warmly as she opens the front door to welcome Chris and Allie, who carry gift bags, board games, and snacks while one of them cheerfully holds up a comical squeaky rubber {{silly_creature}} dog toy for German Shepherd Hobbs sitting excitedly at their feet",
                text: "The doorbell rang twice on a breezy bright day, and in walked the LaFays to visit and stay! They brought games and snacks, and something for Hobbs. A squeaky rubber {{silly_creature}} for that goodest good dog."
            },
            {
                characters: ["ransom", "chris", "allie"],
                scene: "Whimsical watercolor-and-ink living room bursting with motion: 3-year-old Ransom giggling mischievously as {{a:gadget}} bounces comically right over Chris and Allie's heads before their coats are even off, sending {{messy_thing}} swirling from the sofa up to a crooked chandelier while everyone laughs",
                text: "But before coats were hung or hello could be said, Ransom's {{gadget}} went \"{{sound_effect}}!\" right over their heads! Everyone laughed as it kicked into gear, sending {{messy_thing}} swirling from sofa to chandelier!"
            },
            {
                characters: ["mary", "ransom", "hobbs"],
                scene: "Playful chaotic Dr. Seuss style watercolor spread: 3-year-old Ransom giggling atop a whimsical pile of pillows trying to catch floating {{messy_thing}}, German Shepherd Hobbs balancing one on his nose looking amused, while Mary cheerfully orchestrates the cleanup by {{silly_rule}}",
                text: "With Ransom mid-giggle and Hobbs in a spin, the tumbling {{messy_thing}} drifted back in. \"To tame this contraption,\" laughed Mary with flair, \"we must win it over by {{silly_rule}} right there!\" And with that and no further, the wacky machine miraculously slowed to a purr."
            },
            {
                characters: ["mary", "chris", "allie"],
                scene: "Joyful whimsical watercolor kitchen feast: Mary proudly carrying a comically tall, gravity-defying platter of {{breakfast_tower}} to a bright cozy table where Chris and Allie cheer with coffee mugs raised in celebration",
                text: "Once every last bounce had settled to rest, Mary brought out the treat everybody loved best: a sky-scraping tower of {{breakfast_tower}} stacked tall! Chris and Allie declared it the most delightful celebration of all."
            }
        ]
    },
    {
        id: "first-date-wild",
        title: "What If: Our First Date Gone Wild",
        badge: "3D Storybook Rom-Com",
        icon: "💘",
        tagline: "An alternate-timeline rom-com where dinner for two gets delightfully hijacked.",
        artStyle: "High-budget modern 3D CGI animated feature film frame (Pixar and Disney Animation style), sculpted 3D characters with realistic hair grooming and subsurface skin lighting, tactile cloth textures, glossy cinematic golden bokeh fairy lights, shallow depth-of-field cinema lens",
        loadingMessages: [
            "Lighting the romantic cafe fairy lights...",
            "Sneaking a surprise guest past the maître d'...",
            "Plating a dangerously bold appetizer...",
            "Capturing the moment JC knew she was The One..."
        ],
        inputs: [
            {
                key: "fancy_venue",
                label: "A Charming or Over-the-Top Date Spot",
                hint: "Where this alternate-timeline first date happens (noun)",
                placeholder: "e.g., candlelit rooftop greenhouse",
                suggestions: [
                    "candlelit rooftop greenhouse bistro",
                    "twinkling riverside jazz cafe",
                    "cozy vintage bookstore espresso bar",
                    "moonlit botanical garden patio",
                    "charming Parisian corner patisserie"
                ]
            },
            {
                key: "animal",
                label: "A Totally Unexpected Exotic Animal",
                hint: "Definitely not on the restaurant guest list (noun)",
                placeholder: "e.g., tuxedo-wearing penguin",
                suggestions: [
                    "sassy pink flamingo",
                    "curious baby alpaca",
                    "mischievous capuchin monkey",
                    "strutting peacock",
                    "overly confident penguin"
                ]
            },
            {
                key: "chaotic_action",
                label: "A Hilarious Stunt the Animal Pulls",
                hint: "Action phrase ending in -ing",
                placeholder: "e.g., tango-dancing across the breadsticks",
                suggestions: [
                    "moonwalking across the white tablecloth",
                    "conducting the string quartet with a breadstick",
                    "wearing a napkin like a royal cape",
                    "photobombing every nearby candlelit table",
                    "trying to order dessert from the waiter"
                ]
            },
            {
                key: "spicy_food",
                label: "A Bold or Spicy Dish on the Table",
                hint: "Mary's secret weapon for calming the situation (noun)",
                placeholder: "e.g., sizzling jalapeno queso",
                suggestions: [
                    "volcanic jalapeno-mango flatbread",
                    "sizzling cayenne honey shrimp",
                    "habanero dark-chocolate chili tacos",
                    "fiery dragon-sauce dumplings",
                    "extra-spicy Nashville hot sliders"
                ]
            },
            {
                key: "sweet_quote",
                label: "A Classic Rom-Com One-Liner",
                hint: "What Mary says with effortless cool",
                placeholder: "e.g., Honestly, best Tuesday ever.",
                suggestions: [
                    "Honestly, this beats small talk by a mile.",
                    "Should we invite it for coffee next week too?",
                    "I always appreciate a date with plot twists.",
                    "Well, at least nobody can say we're boring!",
                    "Ten out of ten—would definitely go on date number two."
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "jc"],
                scene: "Warm Pixar-style 3D romantic evening inside {{a:fancy_venue}} glowing with golden string lights: Mary and JC sitting across a cozy candlelit table smiling warmly at each other over coffee and menus, classic rom-com sparkle in the air",
                text: "In an alternate universe, JC wanted his first date with Mary at {{a:fancy_venue}} to be effortlessly smooth and cinematic. The fairy lights twinkled, the conversation flowed like magic, and JC thought, *Nothing could possibly top this.*"
            },
            {
                characters: ["mary", "jc"],
                scene: "Hilarious Pixar 3D comedic beat inside {{a:fancy_venue}}: {{a:animal}} has wandered right up to their candlelit table and is joyfully {{chaotic_action}}, while JC looks wide-eyed and comically frozen in surprise and Mary bursts into an amused, poised smile",
                text: "That was the exact second the patio doors swung open and {{a:animal}} strolled straight up to their table, proudly {{chaotic_action}}! While the waiter gasped and JC tried his very best to look suavely unbothered, Mary didn't even flinch."
            },
            {
                characters: ["mary", "jc"],
                scene: "Expressive Pixar 3D animation frame in the glowing restaurant: Mary calmly and gracefully sliding a steaming plate of {{spicy_food}} toward the fascinated {{animal}} who leans in sniffing happily, while JC watches Mary with starry-eyed awe and laughter",
                text: "With total grace and a mischievous grin, Mary calmly offered the uninvited guest a bite of {{spicy_food}}—instant diplomacy. The {{animal}} gave an approving nod and trotted politely back toward the courtyard like a satisfied food critic."
            },
            {
                characters: ["mary", "jc"],
                scene: "Heartwarming Pixar 3D closing shot under warm golden fairy lights outside {{a:fancy_venue}}: Mary and JC walking side by side laughing warmly and sharing a sweet glance under a starry night sky, cozy romantic glow",
                text: "Mary looked across the candlelight, laughed, and said, \"{{sweet_quote}}\" Right then and there—wild animals, spicy food, and all—JC knew he was sitting across from his favorite person for the rest of his life."
            }
        ]
    },
    {
        id: "apologetics-time-traveler",
        title: "The Apologetics Time-Traveler",
        badge: "Historical Graphic Novel",
        icon: "⏳",
        tagline: "One sip of morning coffee, one shimmering portal, and suddenly it's 1st-century Jerusalem.",
        artStyle: "Museum-grade classical oil painting and European historical graphic novel art, rich visible impasto oil brushstrokes on textured canvas, dramatic golden-hour Mediterranean chiaroscuro sunlight over ancient 1st-century Jerusalem limestone courtyards, olive trees, parchment scrolls, deep ochre, ultramarine, and terracotta pigments",
        loadingMessages: [
            "Opening a shimmering portal to 1st-century Jerusalem...",
            "Packing ancient scrolls and a travel mug...",
            "Teaching Hobbs to sit politely near olive trees...",
            "Painting the golden-hour marketplace finale..."
        ],
        inputs: [
            {
                key: "coffee_order",
                label: "Your Essential Morning Coffee Order",
                hint: "What you're holding when the portal opens (noun)",
                placeholder: "e.g., iced dark-roast americano",
                suggestions: [
                    "piping-hot bold espresso",
                    "dark-roast pour-over in a travel mug",
                    "velvety cinnamon oat cortado",
                    "double-shot black coffee",
                    "rich mocha cold brew"
                ]
            },
            {
                key: "modern_item",
                label: "Random Modern Item in Your Purse or Pocket",
                hint: "Something baffling to ancient scholars (noun)",
                placeholder: "e.g., sparkly lip balm tube",
                suggestions: [
                    "clicky highlighter pen",
                    "tiny bottle of hand sanitizer",
                    "sunglasses case",
                    "crinkly dark-chocolate wrapper",
                    "retractable measuring tape"
                ]
            },
            {
                key: "scripture_topic",
                label: "Deep Biblical or Jewish Context Topic",
                hint: "A rich topic Mary could unpack for hours",
                placeholder: "e.g., the Feast of Tabernacles",
                suggestions: [
                    "the rich symbolism of the Feast of Tabernacles",
                    "first-century rabbi and talmidim traditions",
                    "the hospitality customs behind the parables",
                    "how ancient covenant meals foreshadowed grace",
                    "the layered poetry of the Psalms of Ascent"
                ]
            },
            {
                key: "ancient_snack",
                label: "A Tasty Ancient Marketplace Treat",
                hint: "What Hobbs happily accepts as payment (noun)",
                placeholder: "e.g., warm honey-drizzled flatbread",
                suggestions: [
                    "warm sesame flatbread crusts",
                    "sweet figs and roasted almonds",
                    "honey-glazed pomegranate cakes",
                    "freshly baked olive-oil pita",
                    "spiced date-and-walnut rolls"
                ]
            },
            {
                key: "reaction_word",
                label: "A Dramatic Reaction Word",
                hint: "How the crowd of scholars reacts (adjective)",
                placeholder: "e.g., utterly gobsmacked",
                suggestions: [
                    "utterly gobsmacked",
                    "delightfully flabbergasted",
                    "completely thunderstruck",
                    "joyfully astounded",
                    "speechlessly impressed"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "jc"],
                scene: "Painterly historical graphic novel panel: golden swirling time-portal fading behind Mary and JC as they step onto a sunlit 1st-century Jerusalem limestone courtyard lined with olive trees; Mary holds her mug of {{coffee_order}} with amazed delight while JC cautiously holds up {{a:modern_item}} like a mysterious artifact",
                text: "Mid-sip of her {{coffee_order}}, the kitchen shimmered gold—and Mary stepped straight into a sunlit courtyard in 1st-century Jerusalem! Right beside her stood JC, clutching {{a:modern_item}} and whispering, \"Whatever you do, act like we belong here.\""
            },
            {
                characters: ["mary", "jc", "hobbs"],
                scene: "Warm lantern-and-sunlight painterly graphic novel scene in an ancient stone marketplace shaded by olive branches: Mary speaking warmly and passionately beside unrolled parchment scrolls while curious robed scholars lean in fascinated, JC smiling proudly beside her, and German Shepherd Hobbs sitting nobly nearby eyeing a basket of {{ancient_snack}}",
                text: "Within minutes, a lively circle of curious scholars had gathered. Drawing on years of loving study, Mary unpacked {{scripture_topic}} with such clarity, humility, and heart that the whole courtyard stood {{reaction_word}}—while Hobbs quietly negotiated three helpings of {{ancient_snack}} from a delighted baker."
            },
            {
                characters: ["mary", "jc", "hobbs"],
                scene: "Golden-hour painterly graphic novel finale: Mary, JC, and German Shepherd Hobbs walking back through a warm glowing golden arch overlooking ancient Jerusalem's sunlit rooftops, carrying a small woven basket of {{ancient_snack}} and beaming with joy",
                text: "As the golden portal hummed softly for their ride back to Conyers, the scholars waved goodbye with fresh baskets of {{ancient_snack}}. JC squeezed Mary's hand and laughed: \"You really *do* bring history to life everywhere you go.\""
            }
        ]
    },
    {
        id: "sosia-collective-launch",
        title: "Sosia Collective Launch Day",
        badge: "Editorial Mockumentary",
        icon: "🚀",
        tagline: "Five minutes to go live—and Chief Chaos Officer Ransom has strong executive demands.",
        artStyle: "Candid handheld TV mockumentary still photograph (like The Office or Parks and Rec, realistic modern digital documentary camera look, NOT a painting or cartoon), slightly off-center documentary framing with natural daylight in a bustling creative home studio, crisp realistic lens depth and authentic candid expressions",
        loadingMessages: [
            "Cueing the awkward mockumentary camera zoom...",
            "Reviewing Ransom's non-negotiable snack contract...",
            "Polishing the big 'Publish' button...",
            "Popping open the victory treats..."
        ],
        inputs: [
            {
                key: "product_name",
                label: "A Ridiculously Fun New Product Name",
                hint: "Sosia Collective's big surprise launch (noun)",
                placeholder: "e.g., The Cozy Chaos Planner 3000",
                suggestions: [
                    "The Intentional Nap-Time Optimizer",
                    "Artisanal Toddler Negotiation Cards",
                    "The Unlimited Coffee Horizon Mug",
                    "Cozy Chaos Command Center Pro",
                    "Pocket-Sized Family Inside-Joke Archive"
                ]
            },
            {
                key: "buzzword",
                label: "An Over-the-Top Startup Buzzword",
                hint: "Something hilarious JC says seriously to the camera",
                placeholder: "e.g., hyper-synergistic paradigm shift",
                suggestions: [
                    "hyper-synergistic cozy disruption",
                    "artisanal cloud-native game-changer",
                    "next-gen intentionality flywheel",
                    "quantum-aligned lifestyle breakthrough",
                    "ultra-scalable joy ecosystem"
                ]
            },
            {
                key: "snack_demand",
                label: "A Toddler's Non-Negotiable Snack Demand",
                hint: "Must be delivered immediately or mutiny ensues (noun)",
                placeholder: "e.g., exactly seven cheddar bunnies",
                suggestions: [
                    "exactly seven cheddar bunnies in the blue bowl",
                    "sliced strawberries with ZERO green tops",
                    "peanut butter toast cut into tiny triangles",
                    "warm apple slices arranged like a smiley face",
                    "emergency emergency-cheese sticks"
                ]
            },
            {
                key: "office_crisis",
                label: "A Funny Last-Minute Work-From-Home Twist",
                hint: "What almost derails the countdown (noun)",
                placeholder: "e.g., fort built out of shipping boxes",
                suggestions: [
                    "a surprise blanket fort built over the Wi-Fi router",
                    "a parade of toy trucks blocking the desk chair",
                    "Hobbs accidentally stepping on the keyboard",
                    "a mysterious disappearance of all charging cables",
                    "a sudden living-room marching band rehearsal"
                ]
            },
            {
                key: "celebration_treat",
                label: "Your Well-Earned Launch Victory Treat",
                hint: "How the whole team celebrates (noun)",
                placeholder: "e.g., artisanal dark chocolate truffles",
                suggestions: [
                    "dark-chocolate sea-salt truffles",
                    "fancy iced espresso affogatos",
                    "warm skillet chocolate-chip cookies",
                    "a towering celebratory cheese-and-chocolate board",
                    "triple-fudge bakery brownies"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "jc", "ransom"],
                scene: "Comedic editorial mockumentary home-studio illustration: JC gesturing earnestly like a documentary interview beside a whiteboard labeled with rocket doodles, while Mary keeps a hilarious calm deadpan smile at a glowing laptop and 3-year-old Ransom holds up an empty snack bowl demanding {{snack_demand}}",
                text: "Five minutes before Sosia Collective unveiled \"{{product_name}},\" JC leaned toward the imaginary camera crew and solemnly declared it \"{{a:buzzword}}.\" Right on cue, Chief Chaos Officer Ransom staged a boardroom mutiny demanding {{snack_demand}}."
            },
            {
                characters: ["mary", "ransom", "hobbs"],
                scene: "Lively ink-and-gouache editorial comic panel in a sunlit living room studio: Mary gracefully balancing a bowl of {{snack_demand}} in one hand while coolly resolving {{office_crisis}} with the other, as Ransom grins happily and German Shepherd Hobbs watches proudly like Head of Security",
                text: "Just as {{office_crisis}} threatened the final countdown, Mary went full executive legend. With {{snack_demand}} delivered in record time and Hobbs keeping dignified order as Head of Security, she reached over and tapped 'Publish' without even spilling her coffee."
            },
            {
                characters: ["mary", "jc", "ransom"],
                scene: "Triumphant warm gouache mockumentary freeze-frame in the cozy sunlit studio: Mary, JC, and Ransom throwing confetti and clinking plates of {{celebration_treat}} in joyful celebration, warm golden light streaming across their smiling faces",
                text: "Launch day was an instant smash! The whole Sosia Collective crew—CEO Mary, co-founder JC, and a very satisfied Ransom—celebrated their five-star debut with {{celebration_treat}}, already dreaming up the next big adventure."
            }
        ]
    },
    {
        id: "silly-family-christmas",
        title: "Silly Family Christmas",
        badge: "Vintage Holiday Watercolor",
        icon: "🎄",
        tagline: "Twinkling lights, an absurd tree topper, and the best kind of Christmas morning chaos.",
        artStyle: "Classic 1950s vintage heirloom Christmas card illustration, delicate hand-painted watercolor and fine colored-pencil on cold-press textured cotton paper, nostalgic festive palette of deep evergreen, holly red, warm cream, and twinkling antique-gold candlelight glow",
        loadingMessages: [
            "Stringing warm gold lights on the evergreen tree...",
            "Balancing a very questionable tree topper...",
            "Wrapping the mystery box with extra ribbon...",
            "Lighting the cozy Christmas evening hearth..."
        ],
        inputs: [
            {
                key: "holiday_drink",
                label: "Your Cozy Christmas Morning Drink",
                hint: "Steaming in festive mugs (noun)",
                placeholder: "e.g., peppermint dark-chocolate mocha",
                suggestions: [
                    "peppermint dark-chocolate mocha",
                    "spiced cinnamon-clove bold coffee",
                    "rich velvety hot cocoa with espresso",
                    "gingerbread oat latte",
                    "warm vanilla-bean Christmas roast"
                ]
            },
            {
                key: "tree_topper",
                label: "An Absurd Substitute Tree Topper",
                hint: "Definitely not a traditional star or angel (noun)",
                placeholder: "e.g., plush rubber chicken wearing a Santa hat",
                suggestions: [
                    "stuffed dinosaur wearing a Santa hat",
                    "giant golden waffle",
                    "sparkly kitchen whisk",
                    "tiny knitted crown on a teddy bear",
                    "googly-eyed coffee mug"
                ]
            },
            {
                key: "gift_item",
                label: "A Ridiculously Unexpected Wrapped Gift",
                hint: "What pops out of the mystery box (noun)",
                placeholder: "e.g., matching glow-in-the-dark pajamas",
                suggestions: [
                    "matching oversized reindeer slippers for everyone",
                    "a singing yodeling pickle ornament",
                    "a three-foot-tall inflatable gingerbread man",
                    "matching superhero aprons",
                    "a velvet pillow shaped like a giant croissant"
                ]
            },
            {
                key: "carol_twist",
                label: "A Silly Holiday Shout or Sound Effect",
                hint: "What everyone cheers when the gift opens",
                placeholder: "e.g., JINGLE-BOING-HOORAY",
                suggestions: [
                    "FA-LA-LA-KA-POW",
                    "JINGLE-BELLS-AND-ESPRESSO",
                    "HO-HO-HOLD EVERYTHING",
                    "MERRY-CHAOS-TO-ALL",
                    "TINSEL-TIME-TRIUMPH"
                ]
            },
            {
                key: "christmas_treat",
                label: "Favorite Christmas Dessert or Goodie",
                hint: "Enjoyed by the twinkling tree (noun)",
                placeholder: "e.g., dark-chocolate peppermint bark",
                suggestions: [
                    "homemade dark-chocolate peppermint bark",
                    "warm cinnamon-sugar pull-apart bread",
                    "cranberry-orange shortbread cookies",
                    "chocolate-dipped gingerbread stars",
                    "salted-caramel holiday fudge"
                ]
            },
            {
                key: "family_wish",
                label: "One Sweet Word for the Year Ahead",
                hint: "A blessing or favorite feeling (noun)",
                placeholder: "e.g., wonder",
                suggestions: [
                    "wonder",
                    "laughter",
                    "adventure",
                    "peace",
                    "joyful grace"
                ]
            }
        ],
        pages: [
            {
                characters: ["mary", "jc", "ransom"],
                scene: "Warm vintage Christmas watercolor living room in Conyers: glowing tall evergreen tree decorated with antique gold ornaments and topped comically with {{a:tree_topper}}; Mary holds a steaming mug of {{holiday_drink}} laughing warmly while JC holds 3-year-old Ransom on his shoulders admiring their masterpiece",
                text: "Christmas morning in Conyers began with steaming mugs of {{holiday_drink}} and a sudden burst of laughter—Captain Ransom had proudly crowned the tree with {{a:tree_topper}}, while JC nodded solemnly and insisted it looked \"very intentional.\""
            },
            {
                characters: ["mary", "chris", "allie"],
                scene: "Festive heirloom holiday watercolor dining room adorned with evergreen garlands and twinkling lights: Mary, Chris, and Allie laughing together around an open ribbon-wrapped gift box revealing {{a:gift_item}}, warm glowing candles and holiday cheer",
                text: "When Chris and Allie arrived carrying arms full of cheer, the mystery box in the corner stole the entire afternoon. Out popped {{a:gift_item}}, setting off a wave of belly laughs and an instant chorus of \"{{carol_twist}}!\""
            },
            {
                characters: ["mary", "jc", "hobbs"],
                scene: "Cozy vintage Christmas kitchen-and-hearth watercolor illustration: Mary and JC smiling warmly over a festive plate of {{christmas_treat}} by the twinkling tree while German Shepherd Hobbs wears a cute festive plaid bandana sitting very politely beside them",
                text: "After the wrapping paper settled into joyful drifts, Mary and JC shared a quiet laugh over a plate of {{christmas_treat}}—with Hobbs sitting like a perfect gentleman in his holiday bandana, hoping for a crumb of Christmas magic."
            },
            {
                characters: ["mary", "ransom", "hobbs"],
                scene: "Heartwarming golden-hour Christmas evening storybook watercolor finale: glowing stone fireplace, twinkling evergreen tree reflecting in the windowpane, Mary wrapped in a cozy knitted blanket smiling lovingly with sleepy happy 3-year-old Ransom snuggled beside her and noble German Shepherd Hobbs curled peacefully by the hearth",
                text: "By evening, with golden lights twinkling softly in the window and Hobbs snoozing by the hearth, Mary wrapped Ransom close and smiled at the beautiful life around her—grateful for a Christmas overflowing with love, laughter, and {{family_wish}}."
            }
        ]
    }
];
