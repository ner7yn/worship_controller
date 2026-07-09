{
	"patcher" : 	{
		"fileversion" : 1,
		"appversion" : 		{
			"major" : 8,
			"minor" : 6,
			"revision" : 0,
			"architecture" : "x64",
			"modernui" : 1
		},
		"rect" : [ 100.0, 100.0, 900.0, 700.0 ],
		"bglocked" : 0,
		"openinpresentation" : 1,
		"default_fontsize" : 12.0,
		"default_fontface" : 0,
		"default_fontname" : "Arial",
		"gridonopen" : 1,
		"gridsize" : [ 15.0, 15.0 ],
		"gridsnaponopen" : 1,
		"objectsnaponopen" : 1,
		"statusbarvisible" : 2,
		"toolbarvisible" : 1,
		"lefttoolbarpinned" : 0,
		"toptoolbarpinned" : 0,
		"righttoolbarpinned" : 0,
		"bottomtoolbarpinned" : 0,
		"toolbars_unpinned_last_save" : 0,
		"tallnewobj" : 0,
		"boxanimatetime" : 200,
		"enablehscroll" : 1,
		"enablevscroll" : 1,
		"devicewidth" : 600.0,
		"description" : "WorshipControl MVP — OSC bridge between Ableton Live and the phone app",
		"digest" : "",
		"tags" : "worship osc ableton live control",
		"style" : "",
		"subpatcher_template" : "",
		"assistshowspatchername" : 0,
		"boxes" : [ 
			{
				"box" : 				{
					"id" : "obj-1",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 20.0, 20.0, 560.0, 30.0 ],
					"text" : "WorshipControl v1  —  OSC ↔ Ableton Live bridge",
					"style" : "helpfile_description",
					"fontsize" : 16.0,
					"fontface" : 1
				}
			},
			{
				"box" : 				{
					"id" : "obj-ip",
					"maxclass" : "live.text",
					"numinlets" : 1,
					"numoutlets" : 2,
					"patching_rect" : [ 20.0, 60.0, 180.0, 22.0 ],
					"parameter_enable" : 1,
					"varname" : "phone_ip",
					"Parameter" : 					{
						"Initial_enable" : 0,
						"Initial" : 0,
						"longname" : "Phone IP",
						"shortname" : "Phone IP",
						"type" : 3,
						"unitstyle" : 0
					}
				}
			},
			{
				"box" : 				{
					"id" : "obj-node",
					"maxclass" : "node.script",
					"numinlets" : 1,
					"numoutlets" : 2,
					"patching_rect" : [ 20.0, 120.0, 220.0, 40.0 ],
					"text" : "node.script osc.js"
				}
			},
			{
				"box" : 				{
					"id" : "obj-jsableton",
					"maxclass" : "js",
					"numinlets" : 1,
					"numoutlets" : 2,
					"patching_rect" : [ 280.0, 120.0, 220.0, 40.0 ],
					"text" : "js ableton.js"
				}
			},
			{
				"box" : 				{
					"id" : "obj-metro",
					"maxclass" : "metro",
					"numinlets" : 2,
					"numoutlets" : 1,
					"patching_rect" : [ 280.0, 70.0, 80.0, 22.0 ],
					"text" : "metro 500"
				}
			},
			{
				"box" : 				{
					"id" : "obj-loadbang",
					"maxclass" : "loadbang",
					"numinlets" : 0,
					"numoutlets" : 1,
					"patching_rect" : [ 280.0, 40.0, 70.0, 22.0 ]
				}
			},
			{
				"box" : 				{
					"id" : "obj-jsqueue",
					"maxclass" : "js",
					"numinlets" : 1,
					"numoutlets" : 2,
					"patching_rect" : [ 560.0, 120.0, 220.0, 40.0 ],
					"text" : "js queue.js"
				}
			},
			{
				"box" : 				{
					"id" : "obj-route",
					"maxclass" : "route",
					"numinlets" : 1,
					"numoutlets" : 4,
					"patching_rect" : [ 20.0, 200.0, 300.0, 22.0 ],
					"text" : "route hello command goto transport"
				}
			},
			{
				"box" : 				{
					"id" : "obj-statuslabel",
					"maxclass" : "live.comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 20.0, 300.0, 200.0, 20.0 ],
					"text" : "OSC Status:"
				}
			},
			{
				"box" : 				{
					"id" : "obj-statusout",
					"maxclass" : "live.comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 120.0, 300.0, 200.0, 20.0 ],
					"varname" : "status_display"
				}
			},
			{
				"box" : 				{
					"id" : "obj-portlabel",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 20.0, 330.0, 400.0, 20.0 ],
					"text" : "Listening on UDP :9000   →   Sending to phone :9001"
				}
			}
		],
		"lines" : [ 
			{
				"patchline" : {
					"source" : [ "obj-loadbang", 0 ],
					"destination" : [ "obj-metro", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-metro", 0 ],
					"destination" : [ "obj-jsableton", 0 ]
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-jsableton", 0 ],
					"destination" : [ "obj-node", 0 ],
					"comment" : "state JSON → node → OSC send"
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-node", 0 ],
					"destination" : [ "obj-route", 0 ],
					"comment" : "incoming commands"
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-route", 2 ],
					"destination" : [ "obj-jsableton", 0 ],
					"comment" : "goto → ableton.js"
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-route", 3 ],
					"destination" : [ "obj-jsableton", 0 ],
					"comment" : "transport → ableton.js"
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-route", 1 ],
					"destination" : [ "obj-jsqueue", 0 ],
					"comment" : "command → queue"
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-jsqueue", 0 ],
					"destination" : [ "obj-jsableton", 0 ],
					"comment" : "queue output → goto"
				}
			},
			{
				"patchline" : {
					"source" : [ "obj-ip", 0 ],
					"destination" : [ "obj-node", 0 ]
				}
			}
		],
		"parameters" : 		{
			"obj-ip" : [ "phone_ip", "phone_ip" ]
		},
		"dependency_cache" : [ 
			{
				"name" : "osc.js",
				"bootpath" : "~/Documents/Max 8/Packages/WorshipControl/js",
				"patcherrelativepath" : "./js",
				"type" : "TEXT",
				"implicit" : 1
			},
			{
				"name" : "ableton.js",
				"bootpath" : "~/Documents/Max 8/Packages/WorshipControl/js",
				"patcherrelativepath" : "./js",
				"type" : "TEXT",
				"implicit" : 1
			},
			{
				"name" : "queue.js",
				"bootpath" : "~/Documents/Max 8/Packages/WorshipControl/js",
				"patcherrelativepath" : "./js",
				"type" : "TEXT",
				"implicit" : 1
			}
		],
		"autosave" : 0
	}
}
