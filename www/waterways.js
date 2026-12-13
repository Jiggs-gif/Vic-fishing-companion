const WATERWAYS_DATA = [
  {
    id: "blue-rock",
    name: "Blue Rock Lake",
    region: "West Gippsland (Willow Grove)",
    type: "Freshwater Impoundment",
    coords: [-38.076, 146.183],
    overview: "Timber-lined lake known for trophy Australian Bass, schooling Redfin, and Trout. Steep banks and submerged standing timber hold fish year-round.",
    landBased: {
      access: "Old Tanjil Road bridge area, Spillway wall, and designated bank tracks near the boat ramp. Wading is limited due to steep drop-offs and snags.",
      tips: "Cast parallel to drowned timber edges at dawn/dusk. Let vibes or soft plastics sink near the bridge pylons for schooling Redfin."
    },
    waterBased: {
      access: "Concrete ramp at Old Tanjil Road (great for kayaks and boats). Electric motors or low-speed vessels ideal around standing timber.",
      tips: "Sound out standing trees in 6–12m of water for suspended Bass and Redfin. Work tight to timber trunks with weedless plastics or spinnerbaits."
    },
    species: [
      {
        name: "Australian Bass",
        lures: "3/8oz–1/2oz Spinnerbaits (purple/black), 2.5\"–3\" Grub soft plastics (motor oil/bloodworm), small lipless crankbaits, surface cicadas (summer dusk).",
        bait: "Live earthworms, scrub worms, yabbies (unweighted or lightly weighted near timber).",
        rig: "Running sinker rig with 6–10lb fluorocarbon leader (1.5m) to a #1/0 baitholder hook, or 1/6oz–1/4oz jighead for plastics."
      },
      {
        name: "Redfin",
        lures: "35mm–50mm metal blades/vibes, small diving hardbodies (gold/redfin pattern), 2.5\" paddle-tail plastics, Tassie Devils.",
        bait: "Bunch of earthworms or small yabbies.",
        rig: "Paternoster rig with two #4 hooks when vertical jigging schools, or light running sinker rig."
      },
      {
        name: "Brown & Rainbow Trout",
        lures: "7g–13g Tassie Devils (pink/yellow wing), Rapala Countdown minnows, small bladed spinners.",
        bait: "PowerBait (rainbow/chartreuse), mudeyes under a bubble float, scrub worms.",
        rig: "Bubble float rig set 1.5–2m deep with 6lb fluorocarbon trace, or flat-line trolling lures at 2.5–3.5 knots."
      }
    ]
  },
  {
    id: "nillahcootie",
    name: "Lake Nillahcootie",
    region: "North East VIC (Near Mansfield)",
    type: "Freshwater Impoundment",
    coords: [-36.878, 146.015],
    overview: "Shallow-to-medium depth reservoir famous for Golden Perch (Yellowbelly), Murray Cod, and Redfin around flooded creek beds and rocky points.",
    landBased: {
      access: "Accessible along the Midland Highway shoreline, dam wall area, and Sandy Creek inlet when water levels allow.",
      tips: "Target rocky points and submerged old fence lines during low light. Soak yabbies or worms off gravel points."
    },
    waterBased: {
      access: "Main concrete boat ramp off Midland Hwy; easy kayak launch from gentle gravel banks.",
      tips: "Follow the submerged Broken River channel and flooded timber margins. Troll deep-diving hardbodies along the old riverbed."
    },
    species: [
      {
        name: "Golden Perch (Yellowbelly)",
        lures: "5/8oz Spinnerbaits (chartreuse/black), 50mm–65mm lipless crankbaits, soft vibes (TN60 style), 3\" curl-tail grubs.",
        bait: "Live yabbies, shrimp, scrub worms.",
        rig: "Running ball sinker onto a swivel with 12–15lb fluorocarbon leader and #2/0–#3/0 circle or baitholder hook."
      },
      {
        name: "Murray Cod",
        lures: "Large spinnerbaits (1oz+), 120mm+ deep-diving hardbodies, large swimbaits, surface paddlers at night.",
        bait: "Large yabbies, bardi grubs, cheese/chicken breast.",
        rig: "Heavy running sinker rig: 30–50lb braid mainline, 30–40lb fluorocarbon leader, #5/0–#7/0 heavy gauge circle hook."
      },
      {
        name: "Redfin",
        lures: "Small metal spoons, 40mm vibes, 2.5\"–3\" grubs.",
        bait: "Earthworms, small shrimp.",
        rig: "Light 6–8lb leader with 1/8oz jighead or double-hook paternoster rig."
      }
    ]
  },
  {
    id: "eildon",
    name: "Lake Eildon",
    region: "Goulburn Valley / High Country",
    type: "Major Freshwater Impoundment",
    coords: [-37.198, 145.912],
    overview: "Massive multi-arm impoundment holding trophy Murray Cod, Golden Perch, Redfin, and Trout across steep rocky banks, drowned trees, and deep basins.",
    landBased: {
      access: "Eildon Pondage, Jerusalem Creek, Bonnie Doon bridge, and Goughs Bay foreshore.",
      tips: "Focus on rocky drop-offs and bridge pylons at Bonnie Doon for Redfin and Yellas, or Eildon Pondage for stocked Trout."
    },
    waterBased: {
      access: "Multiple all-tide ramps (Jerusalem Creek, Goughs Bay, Bonnie Doon, Alliance). Kayaks do best tucked into sheltered arms like Big River or Delatite.",
      tips: "Use side-imaging/sounder to locate submerged timber in 5–15m for Yellas and Cod, or troll lead-core/deep divers in main basin for Trout."
    },
    species: [
      {
        name: "Murray Cod",
        lures: "150mm–200mm jointed swimbaits, 1oz–1.5oz spinnerbaits, 90mm–120mm deep divers (codger/stumpjumper styles).",
        bait: "Large yabbies, bardi grubs.",
        rig: "40–60lb braid, 40–50lb leader, running sinker to #6/0–#8/0 circle hook."
      },
      {
        name: "Golden Perch",
        lures: "Lipless crankbaits, 5/8oz spinnerbaits, 3\" soft plastics hopped down rocky ledges.",
        bait: "Live yabbies, worms.",
        rig: "15lb fluorocarbon leader, #2/0 hook with minimal sinker weight to prevent snagging rocks."
      },
      {
        name: "Trout & Redfin",
        lures: "Tassie Devils, Rapala F7/F9 minnows, small soft plastics, inline spinners.",
        bait: "Mudeyes under float, scrub worms, PowerBait.",
        rig: "6–8lb fluorocarbon trace; unweighted or light split-shot for drifting baits."
      }
    ]
  },
  {
    id: "eagle-point",
    name: "Eagle Point (Mitchell River & Lake King)",
    region: "East Gippsland",
    type: "Estuary & Coastal Lake",
    coords: [-37.893, 147.694],
    overview: "Prime estuary system where the Mitchell River meets Lake King via the Silt Jetties. Renowned for Black Bream, Estuary Perch, and Flathead.",
    landBased: {
      access: "Mitchell River Silt Jetties (miles of bank fishing), Eagle Point foreshore, and boat ramp jetties.",
      tips: "Fish tight to the rock walls and reed edges along the Silt Jetties. Cast parallel to the bank rather than straight out into the middle."
    },
    waterBased: {
      access: "Eagle Point boat ramp and kayak launch beaches along the Silt Jetties.",
      tips: "Drift the river drop-offs and weed edges where the river opens into Lake King. Target submerged logs and jetty piles."
    },
    species: [
      {
        name: "Black Bream",
        lures: "2\"–2.5\" GrubZ or creature baits (bloodworm, motor oil, camo) on 1/16oz–1/12oz jigheads, 35mm–45mm crankbaits (cranka crabs).",
        bait: "Live tube worms, sandworms, peeled prawn, local river shrimp, mussel.",
        rig: "Ultra-light running sinker (00 or 0 ball) straight onto 4–6lb fluorocarbon leader and #4–#2 baitholder/circle hook."
      },
      {
        name: "Dusky Flathead",
        lures: "3\"–4\" paddle-tail soft plastics (white, motor oil, chartreuse) on 1/6oz–1/4oz jigheads, 70mm–90mm soft vibes.",
        bait: "Whitebait, bluebait, pilchard fillets, live shrimp.",
        rig: "10–12lb fluorocarbon leader (wear protection from raspy teeth), running sinker to #1/0–#2/0 long-shank or circle hook."
      },
      {
        name: "Estuary Perch",
        lures: "Small suspending minnows, surface walkers/cicadas at dusk, 2.5\" paddle-tails.",
        bait: "Live shrimp, bass yabbies.",
        rig: "Light 6–8lb fluorocarbon leader with unweighted or lightly weighted #1 hook near structure."
      }
    ]
  },
  {
    id: "westernport",
    name: "Westernport Bay (Piers & Channels)",
    region: "South East VIC (Tooradin, Corinella, Lang Lang, Phillip Island)",
    type: "Tidal Saltwater Bay & Mudflats",
    coords: [-38.348, 145.382],
    overview: "Fast-flowing tidal bay with deep channels and extensive mud/seagrass flats. Strong tidal run dictates rig weights and bite windows.",
    landBased: {
      access: "Cowes Pier, Rhyll Jetty, Corinella Pier, Tooradin Foreshore, and Lang Lang Jetty.",
      tips: "Fish the slack water and first/last hour of the tide change when currents ease. Use star/pyramidal sinkers to hold bottom in run."
    },
    waterBased: {
      access: "Corinella ramp, Tooradin ramp, Rhyll ramp, and kayak launches at Lang Lang / Bass Landing (watch tide heights carefully).",
      tips: "Anchor on channel edges (e.g., Boulton Channel, Lysaght) for Snapper/Gummies, or drift shallow seagrass flats on incoming tides for Whiting and Flathead."
    },
    species: [
      {
        name: "Snapper & Gummy Shark",
        lures: "5\"–7\" jerk shads, slow-pitch jigs (40g–80g), large soft vibes.",
        bait: "Fresh squid rings/strips, whole pilchards, salmon fillets, silver whiting.",
        rig: "Running sinker (3oz–8oz depending on tide) above a 60cm 30–50lb leader with #5/0–#6/0 twin snelled circle hooks (Snapper) or single #6/0–#7/0 circle (Gummy)."
      },
      {
        name: "King George Whiting",
        lures: "Small 2\" bloodworm soft plastics hopped along sand patches in weed.",
        bait: "Pipis, squid strips (tenderized), mussel, bass yabbies.",
        rig: "Paternoster rig with two short droppers, #4–#6 long-shank or circle hooks, 10–12lb leader, and heavy enough sinker to hold bottom."
      },
      {
        name: "Flathead & Australian Salmon",
        lures: "20g–40g metal slugs (for Salmon), 3\"–4\" soft plastics bounced along sand/mud channels (Flathead).",
        bait: "Bluebait, whitebait, pilchard pieces.",
        rig: "Paternoster or running sinker rig with #1/0–#2/0 hooks on 12–15lb fluorocarbon."
      }
    ]
  }
];
