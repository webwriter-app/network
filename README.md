<!-- webwriter:metadata:start -->
# Network (`@webwriter/network@3.1.2`)
[License: MIT](LICENSE) · Version 3.1.2 · `npm install @webwriter/network`

Visualize network topologies and compare different kinds of networks.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
Use `<ww-network>` to present a network topology, compare hubs, switches and routers, practise subnetting and gateways, or let learners trace a packet: in **Simulate** mode they pick a sender and a receiver host, ARP frames and packets move along the links, and the context menu shows the ARP, MAC and routing tables. Without a data block the diagram starts empty and learners build it with the toolbox.

## Writing a diagram
The data block holds the whole diagram; its schema gives every field and the address rules. The widget derives the ARP, MAC and routing tables from the nets and gateways. Draw only the devices the diagram needs: a router port links directly to a host, a switch or port 1 of an access point, so a switch belongs between them only where several wired devices share one router port. For a diagram that learners can simulate, set both port numbers of every connection (each end is then labelled with its port's name and addresses), list the routers on the border of each net in its `gateways`, and give every host in a net with gateways its `defaultGateway`. Simulate mode refuses a diagram that breaks the address rules without saying why; the validate button in edit mode names the problems. So check the addresses against the nets before you hand out a diagram. A supernet cannot share its address with a subnet, so show a range split in halves as the subnets alone.

For an addressing exercise, give ports `127.0.0.1` or leave connection ports at `0`, and let learners fill them in. There is no task or answer checking beyond the validate button, and learners can change everything, including addresses.

## Files, keyboard and print
Import and Export read and write a network file (`.json`) whose shape differs from the data block; the diagram also exports as an SVG picture without the simulation packets. Tab reaches the toolbox and the diagram; arrow keys move the selected node in edit mode, Enter on a node starts a connection while Edge is on, the menu key opens the context menu, and Delete removes the selection. In print the controls are hidden.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/network/dist/widgets/ww-network.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/network/dist/widgets/ww-network.js"></script>
<ww-network></ww-network>
```

With a bundler, run `npm install @webwriter/network` and import `@webwriter/network/widgets/ww-network.js`.

## `WwNetwork` (`<ww-network>`)

Interactive computer network diagram for teaching topologies, IPv4 addressing, switching and routing: hosts and
network devices, the cables and radio links between their numbered ports, and the IPv4 nets around them. Learners
can change the diagram and, in Simulate mode, send a packet from one host to another while the context menu shows
the ARP, MAC and routing tables.

Use it to show a LAN, compare hubs, switches and routers, practise subnetting and gateways, or trace how a packet
finds its way. The whole diagram is the data block; without one the diagram starts empty and learners build it with
the toolbox. There is no answer checking beyond the toolbox button that validates the nets.

**Legacy attributes:** `automate`, `screen` (read in old documents; do not use them).

**Data block:** The diagram: components with their ports, the connections between ports, and the IPv4 nets.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/network@3/schemas/diagram.schema.json",
  "title": "Network diagram",
  "description": "The diagram of <ww-network>. Ids are unique across components and networks. The widget rewrites the block on every change, adding `portLinks` and net `name`s. Simulate mode and the validate button accept the diagram only when every net has a valid address and mask, every port of a host or router inside a net and every gateway's port into a net has an address in the net's range, no host outside the nets has an address in a net's range, and subnets sit in their supernets.",
  "type": "object",
  "properties": {
    "components": {
      "description": "Hosts and network devices.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/component"
      }
    },
    "connections": {
      "description": "Cables and radio links between ports.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/connection"
      }
    },
    "networks": {
      "description": "IPv4 nets, drawn as boxes around their members.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/network"
      }
    }
  },
  "$defs": {
    "component": {
      "type": "object",
      "required": [
        "id",
        "type",
        "ports"
      ],
      "properties": {
        "id": {
          "description": "Unique id that connections, nets and default gateways refer to.",
          "type": "string"
        },
        "name": {
          "description": "Label under the picture; empty gives the type's name, such as 'Router'.",
          "type": "string"
        },
        "type": {
          "description": "Hosts: computer for a desktop or laptop, mobile for a phone or tablet; only the picture differs. Devices: router (joins nets), switch, bridge, accesspoint (wireless), hub, repeater. Other types are skipped.",
          "enum": [
            "computer",
            "mobile",
            "router",
            "switch",
            "bridge",
            "accesspoint",
            "hub",
            "repeater"
          ]
        },
        "x": {
          "description": "Centre in scene coordinates, 0 when left out. The view fits the diagram; place nodes about 100 apart, the members of a net together, and a gateway between its nets, outside their boxes.",
          "type": "number"
        },
        "y": {
          "description": "As `x`; y grows downwards.",
          "type": "number"
        },
        "color": {
          "description": "CSS colour of the picture's background; a gateway shows its nets' colours instead.",
          "type": "string"
        },
        "ports": {
          "description": "The ports in order, the first is port 1; at least one per link. Bridges and repeaters always have 2; hubs, switches and access points without ports get 2.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/port"
          }
        },
        "portLinks": {
          "description": "Written by the widget; ignored on load.",
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "defaultGateway": {
          "description": "Of a host: [id of a gateway of its net, number of the gateway's port facing the net], where packets for other nets go. Without it the host reaches only its own net.",
          "type": [
            "array",
            "null"
          ],
          "prefixItems": [
            {
              "type": "string"
            },
            {
              "type": "integer",
              "minimum": 1
            }
          ],
          "minItems": 2,
          "maxItems": 2
        }
      },
      "allOf": [
        {
          "if": {
            "required": [
              "type"
            ],
            "properties": {
              "type": {
                "enum": [
                  "computer",
                  "mobile",
                  "router"
                ]
              }
            }
          },
          "then": {
            "properties": {
              "ports": {
                "items": {
                  "required": [
                    "type",
                    "mac",
                    "ip4"
                  ]
                }
              }
            }
          }
        },
        {
          "if": {
            "required": [
              "type"
            ],
            "properties": {
              "type": {
                "enum": [
                  "switch",
                  "bridge",
                  "accesspoint"
                ]
              }
            }
          },
          "then": {
            "properties": {
              "ports": {
                "items": {
                  "required": [
                    "mac"
                  ]
                }
              }
            }
          }
        }
      ]
    },
    "port": {
      "type": "object",
      "properties": {
        "name": {
          "description": "Label of a host or router port, such as 'eth0'; empty gives type and number, such as 'ethernet1'. Other devices ignore it.",
          "type": "string"
        },
        "type": {
          "description": "A wireless port links only to a wireless port. Switches and hubs are ethernet only; access points have ethernet on port 1 and wireless on the others, whatever is given.",
          "enum": [
            "ethernet",
            "wireless"
          ]
        },
        "mac": {
          "description": "MAC address, unique in the diagram; a repeated one is dropped.",
          "type": "string",
          "pattern": "^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$",
          "examples": [
            "02:00:00:00:00:01"
          ]
        },
        "ip4": {
          "description": "IPv4 address, unique in the diagram and neither the network nor the broadcast address of its net. '127.0.0.1' stands for none and may repeat. A host sends from its port 1.",
          "type": "string",
          "format": "ipv4"
        },
        "ip6": {
          "description": "IPv6 address, not shown or simulated; may be left out. '0:0:0:0:0:0:0:1' stands for none.",
          "type": "string"
        }
      }
    },
    "connection": {
      "type": "object",
      "required": [
        "from",
        "to"
      ],
      "properties": {
        "id": {
          "description": "Unique among the connections.",
          "type": "string"
        },
        "from": {
          "description": "Id of the component at one end.",
          "type": "string"
        },
        "to": {
          "description": "Id of the component at the other end.",
          "type": "string"
        },
        "inPort": {
          "description": "Number of the port on `from`; each port takes one connection. 0 or left out at either end: a dotted link without ports, for learners to configure.",
          "type": "integer",
          "minimum": 0
        },
        "outPort": {
          "description": "Number of the port on `to`, as for `inPort`.",
          "type": "integer",
          "minimum": 0
        },
        "color": {
          "description": "CSS colour of the line.",
          "type": "string",
          "default": "#70e6af"
        }
      }
    },
    "network": {
      "type": "object",
      "required": [
        "id",
        "components",
        "gateways"
      ],
      "properties": {
        "id": {
          "description": "Unique id; a supernet's `components` may list it. A supernet groups subnets in the picture and the checks, not in routing.",
          "type": "string"
        },
        "address": {
          "description": "Network address with all host bits zero, used by no port and by no other net as its network or broadcast address. Otherwise the net is unconfigured and Simulate refuses the diagram; so a supernet cannot hold the subnet at its own address, such as 192.168.10.0/24 around 192.168.10.0/25.",
          "type": "string",
          "format": "ipv4",
          "examples": [
            "192.168.1.0"
          ]
        },
        "bitmask": {
          "description": "Prefix length; wins over `netmask` when valid.",
          "type": "integer",
          "minimum": 0,
          "maximum": 32
        },
        "netmask": {
          "description": "Dotted netmask matching `bitmask`, such as '255.255.255.0'.",
          "type": "string"
        },
        "components": {
          "description": "Ids of the members: hosts, devices and subnets, each in one net at most. A subnet comes earlier in `networks`.",
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "gateways": {
          "description": "Ids of the routers on the border, which are in no net's `components`. A gateway links directly to a host or device among the members (so a supernet of subnets alone has none), with both port numbers set, and its port on that link has an address in the net.",
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "currentDefaultGateway": {
          "description": "Id of the gateway that hosts fall back to when their default gateway is deleted; default: the first of `gateways`.",
          "type": [
            "string",
            "null"
          ]
        },
        "name": {
          "description": "Written by the widget; ignored on load.",
          "type": "string"
        },
        "color": {
          "description": "CSS colour of the box, drawn translucent.",
          "type": "string"
        },
        "x": {
          "description": "Centre of the box while the net is empty; a net with members is drawn around them.",
          "type": "number"
        },
        "y": {
          "description": "As `x`.",
          "type": "number"
        }
      }
    }
  }
}
```

</details>

**Properties:**
- `components`: The hosts and network devices: `components` of the data block.
- `connections`: The cables and radio links: `connections` of the data block.
- `networks`: The IPv4 nets: `networks` of the data block.
- `editing`: True while the widget is in edit mode of the editor.

**Slots:**
- `data`: The data block. The widget rewrites it on every change.

**CSS parts:**
- `canvas`: The frame that holds the diagram and its controls.
- `net`: A net, drawn as a box around its members.
- `node`: A host or a network device.
- `edge`: A connection between two nodes.

**CSS properties:**
- `--ww-text-color`: Colour of names and port labels.
- `--ww-font-family`: Font of names, port labels and controls.
- `--ww-theme-accent-1`: Colour of the selection, link marks and scrollbars.
- `--ww-theme-accent-2`: Colour of a hovered scrollbar.

**Methods:**
- `importJson(file)`: Reads a network file and builds its diagram; the widget changes only when the returned function runs.
- `importNetwork(files)`: The Import network action: replaces the diagram with the first given network file (`.json`).
- `exportJson()`: The topology as a network file: hosts, connectors, nets and connections, with the tables of a running simulation.
- `exportSvg()`: The diagram as a picture. Simulation packets and the view's pan and zoom are not part of it.
- `exportNetwork()`: The Export network action: downloads the diagram as a network file (`.json`).
- `drawnFrames()`: The frames of the nets with content as the scene draws them.
- `apply(change)`: Runs a change of the diagram as one undo step and saves the result in the document.
- `closeConfigDrawers()`: Closes every widget-contained configuration drawer, so that a drawer never shows stale content.
- `addNode(kind)`: Adds a host, a connector or a net from the toolbox.
- `removeSelected()`: Deletes the selected host, net or connection when the Delete key is pressed on the scene.
- `deleteSelected()`: Deletes the selected host, network device, net or connection as one undo step.
- `validateAllNets()`: Checks every net: the addresses of its members and gateways fit its range, no host outside it has an address in its range, and subnets sit in their supernets. Shows a notice for problems; returns whether all nets are correct.
- `pickEndPoint(role)`: Lets the next click on a node choose the sender or receiver of the simulation.

**Editing config:** `label: Network` · `importFormats: .json` · `exportFormats: .json, image/svg+xml`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>Simple Network: <code>&lt;ww-network&gt;</code></summary>

```html
<ww-network><script type="application/json" slot="data">{"components":[{"id":"host0","name":"host0","color":"#70e6af","type":"mobile","x":-264,"y":-139,"ports":[{"name":"eth0","type":"ethernet","mac":"cf:e4:ff:e3:c7:3c","ip4":"1.1.1.2","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"host1","name":"host1","color":"#70e6af","type":"mobile","x":-265,"y":-87,"ports":[{"name":"eth0","type":"ethernet","mac":"5b:bc:85:54:b1:50","ip4":"1.1.1.3","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"host3","name":"host3","color":"#70e6af","type":"mobile","x":-271,"y":98,"ports":[{"name":"eth0","type":"ethernet","mac":"be:13:39:f6:bf:12","ip4":"1.1.1.7","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"host4","name":"host4","color":"#70e6af","type":"mobile","x":-269,"y":142,"ports":[{"name":"eth0","type":"ethernet","mac":"e9:62:11:30:a9:28","ip4":"1.1.1.6","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"switch0","name":"switch0","color":"#70e6af","type":"switch","x":-230,"y":30,"ports":[{"type":"ethernet","mac":"b6:3d:a8:94:24:93"},{"type":"ethernet","mac":"f9:dd:75:d8:4e:ba"},{"type":"ethernet","mac":"fc:16:6d:1e:f2:a2"}]},{"id":"switch1","name":"switch1","color":"#70e6af","type":"switch","x":19,"y":-76,"ports":[{"type":"ethernet","mac":"77:c8:f7:2a:b4:3f"},{"type":"ethernet","mac":"06:12:e7:dd:6f:1f"},{"type":"ethernet","mac":"40:43:77:2c:1f:0f"},{"type":"ethernet","mac":"29:6b:77:1e:83:b2"}]},{"id":"switch2","name":"switch2","color":"#70e6af","type":"switch","x":9,"y":130,"ports":[{"type":"ethernet","mac":"44:cd:14:5e:9d:2a"},{"type":"ethernet","mac":"5f:65:4e:3a:c6:bb"},{"type":"ethernet","mac":"b5:cf:0f:1f:06:70"},{"type":"ethernet","mac":"fc:07:e0:ef:eb:7b"}]}],"connections":[{"id":"graphEdge0","from":"host0","to":"switch1","inPort":1,"outPort":1,"color":"#70e6af"},{"id":"graphEdge1","from":"switch1","to":"host1","inPort":2,"outPort":1,"color":"#70e6af"},{"id":"graphEdge3","from":"switch1","to":"switch0","inPort":4,"outPort":2,"color":"#70e6af"},{"id":"graphEdge4","from":"switch0","to":"switch2","inPort":1,"outPort":2,"color":"#70e6af"},{"id":"graphEdge6","from":"switch2","to":"host4","inPort":4,"outPort":1,"color":"#70e6af"},{"id":"graphEdge7","from":"switch2","to":"host3","inPort":3,"outPort":1,"color":"#70e6af"}],"networks":[{"id":"net0","components":["host4","host3","host1","host0","switch2","switch1","switch0"],"gateways":[],"netmask":"255.255.255.0","bitmask":24,"address":"1.1.1.0","color":"#70e6af","x":-108,"y":-8}]}</script></ww-network>
```

</details>

<details>
<summary>Complex Network: <code>&lt;ww-network&gt;</code></summary>

```html
<ww-network><script type="application/json" slot="data">{"components":[{"id":"host0","name":"host0","color":"#70e6af","type":"mobile","x":-306,"y":-136,"ports":[{"name":"eth0","type":"ethernet","mac":"cf:e4:ff:e3:c7:3c","ip4":"1.1.1.2","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router2",1]},{"id":"host1","name":"host1","color":"#70e6af","type":"mobile","x":-307,"y":-84,"ports":[{"name":"eth0","type":"ethernet","mac":"5b:bc:85:54:b1:50","ip4":"1.1.1.3","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router3",1]},{"id":"switch0","name":"switch0","color":"#20b2aa","type":"switch","x":-272,"y":33,"ports":[{"type":"ethernet","mac":"b6:3d:a8:94:24:93"},{"type":"ethernet","mac":"f9:dd:75:d8:4e:ba"},{"type":"ethernet","mac":"fc:16:6d:1e:f2:a2"},{"type":"ethernet","mac":"28:d9:3b:6e:21:db"}]},{"id":"switch1","name":"switch1","color":"#20b2aa","type":"switch","x":-23,"y":-73,"ports":[{"type":"ethernet","mac":"77:c8:f7:2a:b4:3f"},{"type":"ethernet","mac":"06:12:e7:dd:6f:1f"},{"type":"ethernet","mac":"40:43:77:2c:1f:0f"},{"type":"ethernet","mac":"29:6b:77:1e:83:b2"}]},{"id":"accessPoint0","name":"accessPoint0","color":"#ff6347","type":"accesspoint","x":488,"y":168,"ports":[{"type":"ethernet","mac":"a5:ba:57:96:67:83"},{"type":"wireless","mac":"58:49:50:be:bb:0e"},{"type":"wireless","mac":"86:24:88:d7:45:81"}]},{"id":"accessPoint1","name":"accessPoint1","color":"#ff6347","type":"accesspoint","x":525,"y":-120,"ports":[{"type":"ethernet","mac":"10:76:d5:03:1b:99"},{"type":"wireless","mac":"d6:44:3f:02:e5:b5"},{"type":"wireless","mac":"42:c3:00:99:aa:fc"}]},{"id":"switch3","name":"switch3","color":"#ff6347","type":"switch","x":319,"y":29,"ports":[{"type":"ethernet","mac":"66:75:73:c9:54:f4"},{"type":"ethernet","mac":"91:69:0f:3f:1b:f5"},{"type":"ethernet","mac":"32:0f:90:06:c9:cf"},{"type":"ethernet","mac":"a6:cb:65:2f:51:d9"},{"type":"ethernet","mac":"c9:6f:4f:94:dc:19"}]},{"id":"host6","name":"host6","color":"#ffa07a","type":"mobile","x":723,"y":188,"ports":[{"name":"eth0","type":"wireless","mac":"6f:45:7c:f1:0d:0a","ip4":"2.2.2.8","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router3",2]},{"id":"host9","name":"host9","color":"#ffa07a","type":"mobile","x":743,"y":-143,"ports":[{"name":"eth0","type":"wireless","mac":"c9:c2:3c:d9:31:76","ip4":"2.2.2.2","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router3",2]},{"id":"router2","name":"router2","color":"#70e6af","type":"router","x":90,"y":130,"ports":[{"name":"port-1","type":"ethernet","mac":"d4:9b:19:ee:97:d8","ip4":"1.1.1.129","ip6":"0:0:0:0:0:0:0:1"},{"name":"port-2","type":"ethernet","mac":"8b:29:d9:d0:ab:20","ip4":"2.2.2.129","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"router3","name":"router3","color":"#70e6af","type":"router","x":87,"y":-35,"ports":[{"name":"port-1","type":"ethernet","mac":"16:ad:d4:e8:fd:b1","ip4":"1.1.1.128","ip6":"0:0:0:0:0:0:0:1"},{"name":"port-2","type":"ethernet","mac":"41:e2:d9:78:b1:0d","ip4":"2.2.2.128","ip6":"0:0:0:0:0:0:0:1"}]}],"connections":[{"id":"graphEdge0","from":"host0","to":"switch1","inPort":1,"outPort":1,"color":"#70e6af"},{"id":"graphEdge1","from":"switch1","to":"host1","inPort":2,"outPort":1,"color":"#70e6af"},{"id":"graphEdge3","from":"switch1","to":"switch0","inPort":4,"outPort":2,"color":"#70e6af"},{"id":"graphEdge8","from":"host6","to":"accessPoint0","inPort":1,"outPort":3,"color":"#ffa07a"},{"id":"graphEdge12","from":"accessPoint1","to":"host9","inPort":3,"outPort":1,"color":"#70e6af"},{"id":"graphEdge14","from":"accessPoint1","to":"switch3","inPort":1,"outPort":1,"color":"#70e6af"},{"id":"graphEdge16","from":"switch3","to":"accessPoint0","inPort":3,"outPort":1,"color":"#ffa07a"},{"id":"graphEdge25","from":"switch0","to":"router3","inPort":3,"outPort":1,"color":"#70e6af"},{"id":"graphEdge26","from":"switch0","to":"router2","inPort":4,"outPort":1,"color":"#70e6af"},{"id":"graphEdge21","from":"router3","to":"switch3","inPort":2,"outPort":5,"color":"#70e6af"},{"id":"graphEdge22","from":"router2","to":"switch3","inPort":2,"outPort":4,"color":"#70e6af"}],"networks":[{"id":"net0","components":["host1","host0","switch1","switch0"],"gateways":["router2","router3"],"netmask":"255.255.255.0","bitmask":24,"address":"1.1.1.0","color":"#70e6af","x":-165,"y":34,"currentDefaultGateway":"router3"},{"id":"net1","components":["accessPoint1","accessPoint0","switch3","host9","host6"],"gateways":["router3","router2"],"netmask":"255.255.255.0","bitmask":24,"color":"#ffa07a","x":527,"y":31,"address":"2.2.2.0","currentDefaultGateway":"router2"}]}</script></ww-network>
```

</details>

<details>
<summary>Triple Network: <code>&lt;ww-network&gt;</code></summary>

```html
<ww-network><script type="application/json" slot="data">{"components":[{"id":"host0","name":"host0","color":"#70e6af","type":"mobile","x":-306,"y":-136,"ports":[{"name":"eth0","type":"ethernet","mac":"cf:e4:ff:e3:c7:3c","ip4":"1.1.1.2","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router2",1]},{"id":"host1","name":"host1","color":"#70e6af","type":"mobile","x":-307,"y":-84,"ports":[{"name":"eth0","type":"ethernet","mac":"5b:bc:85:54:b1:50","ip4":"1.1.1.3","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router3",1]},{"id":"switch0","name":"switch0","color":"#20b2aa","type":"switch","x":-272,"y":33,"ports":[{"type":"ethernet","mac":"b6:3d:a8:94:24:93"},{"type":"ethernet","mac":"f9:dd:75:d8:4e:ba"},{"type":"ethernet","mac":"fc:16:6d:1e:f2:a2"},{"type":"ethernet","mac":"28:d9:3b:6e:21:db"}]},{"id":"switch1","name":"switch1","color":"#20b2aa","type":"switch","x":-23,"y":-73,"ports":[{"type":"ethernet","mac":"77:c8:f7:2a:b4:3f"},{"type":"ethernet","mac":"06:12:e7:dd:6f:1f"},{"type":"ethernet","mac":"40:43:77:2c:1f:0f"},{"type":"ethernet","mac":"29:6b:77:1e:83:b2"}]},{"id":"accessPoint0","name":"accessPoint0","color":"#ff6347","type":"accesspoint","x":488,"y":168,"ports":[{"type":"ethernet","mac":"a5:ba:57:96:67:83"},{"type":"wireless","mac":"58:49:50:be:bb:0e"},{"type":"wireless","mac":"86:24:88:d7:45:81"}]},{"id":"accessPoint1","name":"accessPoint1","color":"#ff6347","type":"accesspoint","x":525,"y":-120,"ports":[{"type":"ethernet","mac":"10:76:d5:03:1b:99"},{"type":"wireless","mac":"d6:44:3f:02:e5:b5"},{"type":"wireless","mac":"42:c3:00:99:aa:fc"}]},{"id":"switch3","name":"switch3","color":"#ff6347","type":"switch","x":319,"y":29,"ports":[{"type":"ethernet","mac":"66:75:73:c9:54:f4"},{"type":"ethernet","mac":"91:69:0f:3f:1b:f5"},{"type":"ethernet","mac":"32:0f:90:06:c9:cf"},{"type":"ethernet","mac":"a6:cb:65:2f:51:d9"},{"type":"ethernet","mac":"c9:6f:4f:94:dc:19"},{"type":"ethernet","mac":"7d:2c:ca:1b:d4:ca"}]},{"id":"host6","name":"host6","color":"#ffa07a","type":"mobile","x":723,"y":188,"ports":[{"name":"eth0","type":"wireless","mac":"6f:45:7c:f1:0d:0a","ip4":"2.2.2.8","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router3",2]},{"id":"host9","name":"host9","color":"#ffa07a","type":"mobile","x":743,"y":-143,"ports":[{"name":"eth0","type":"wireless","mac":"c9:c2:3c:d9:31:76","ip4":"2.2.2.2","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router3",2]},{"id":"router2","name":"router2","color":"#70e6af","type":"router","x":90,"y":130,"ports":[{"name":"port-1","type":"ethernet","mac":"d4:9b:19:ee:97:d8","ip4":"1.1.1.129","ip6":"0:0:0:0:0:0:0:1"},{"name":"port-2","type":"ethernet","mac":"8b:29:d9:d0:ab:20","ip4":"2.2.2.129","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"router3","name":"router3","color":"#70e6af","type":"router","x":87,"y":-35,"ports":[{"name":"port-1","type":"ethernet","mac":"16:ad:d4:e8:fd:b1","ip4":"1.1.1.128","ip6":"0:0:0:0:0:0:0:1"},{"name":"port-2","type":"ethernet","mac":"41:e2:d9:78:b1:0d","ip4":"2.2.2.128","ip6":"0:0:0:0:0:0:0:1"}]},{"id":"host12","name":"host12","color":"#9cb6d6","type":"mobile","x":410,"y":-360,"ports":[{"name":"eth0","type":"ethernet","mac":"e6:39:22:0c:69:89","ip4":"3.3.3.3","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router4",2]},{"id":"host13","name":"host13","color":"#9cb6d6","type":"mobile","x":-106,"y":-349,"ports":[{"name":"eth0","type":"ethernet","mac":"b6:36:3f:d3:87:ec","ip4":"3.3.3.2","ip6":"0:0:0:0:0:0:0:1"}],"defaultGateway":["router4",2]},{"id":"switch4","name":"switch4","color":"#9cb6d6","type":"switch","x":158,"y":-348,"ports":[{"type":"ethernet","mac":"b5:d8:94:4c:72:65"},{"type":"ethernet","mac":"b2:9d:86:25:2b:78"},{"type":"ethernet","mac":"69:b4:79:32:cb:33"}]},{"id":"router4","name":"router4","color":"#70e6af","type":"router","x":156,"y":-119,"ports":[{"name":"port-2","type":"ethernet","mac":"d4:fc:7f:c6:74:3f","ip4":"2.2.2.120","ip6":"0:0:0:0:0:0:0:1"},{"name":"port-3","type":"ethernet","mac":"fe:89:c9:f5:82:02","ip4":"3.3.3.120","ip6":"0:0:0:0:0:0:0:1"}]}],"connections":[{"id":"graphEdge0","from":"host0","to":"switch1","inPort":1,"outPort":1,"color":"#70e6af"},{"id":"graphEdge1","from":"switch1","to":"host1","inPort":2,"outPort":1,"color":"#70e6af"},{"id":"graphEdge3","from":"switch1","to":"switch0","inPort":4,"outPort":2,"color":"#70e6af"},{"id":"graphEdge8","from":"host6","to":"accessPoint0","inPort":1,"outPort":3,"color":"#ffa07a"},{"id":"graphEdge12","from":"accessPoint1","to":"host9","inPort":3,"outPort":1,"color":"#70e6af"},{"id":"graphEdge14","from":"accessPoint1","to":"switch3","inPort":1,"outPort":1,"color":"#70e6af"},{"id":"graphEdge16","from":"switch3","to":"accessPoint0","inPort":3,"outPort":1,"color":"#ffa07a"},{"id":"graphEdge25","from":"switch0","to":"router3","inPort":3,"outPort":1,"color":"#70e6af"},{"id":"graphEdge26","from":"switch0","to":"router2","inPort":4,"outPort":1,"color":"#70e6af"},{"id":"graphEdge21","from":"router3","to":"switch3","inPort":2,"outPort":5,"color":"#70e6af"},{"id":"graphEdge22","from":"router2","to":"switch3","inPort":2,"outPort":4,"color":"#70e6af"},{"id":"graphEdge23","from":"host13","to":"switch4","inPort":1,"outPort":1,"color":"#70e6af"},{"id":"graphEdge24","from":"host12","to":"switch4","inPort":1,"outPort":2,"color":"#70e6af"},{"id":"graphEdge27","from":"switch4","to":"router4","inPort":3,"outPort":2,"color":"#70e6af"},{"id":"graphEdge28","from":"router4","to":"switch3","inPort":1,"outPort":6,"color":"#70e6af"}],"networks":[{"id":"net0","components":["host1","host0","switch1","switch0"],"gateways":["router2","router3"],"netmask":"255.255.255.0","bitmask":24,"address":"1.1.1.0","color":"#70e6af","x":-165,"y":34,"currentDefaultGateway":"router3"},{"id":"net1","components":["accessPoint1","accessPoint0","switch3","host9","host6"],"gateways":["router3","router2","router4"],"netmask":"255.255.255.0","bitmask":24,"color":"#ffa07a","x":527,"y":31,"address":"2.2.2.0","currentDefaultGateway":"router2"},{"id":"net2","components":["host13","host12","switch4"],"gateways":["router4"],"netmask":"255.255.255.0","bitmask":24,"address":"3.3.3.0","color":"#9cb6d6","x":163,"y":-355,"currentDefaultGateway":"router4"}]}</script></ww-network>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: Simple Network (`@webwriter/network/snippets/simple-network.html`), Complex Network (`@webwriter/network/snippets/complex-network.html`), Triple Network (`@webwriter/network/snippets/triple-network.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@1.16.0*
